// Parses every JavaScript file under the staticcontent folders the way the browser loads it and links the imports of every
// module, so that a declaration made twice, a name that a module does not export or a file that is not served fails here
// and not when a page opens. No file is run. An address is resolved in the layout of the web application, as pom.xml
// places the folders in the WAR.
//
// Usage: node --experimental-vm-modules src/test/js/served-scripts.mjs <top of the tree>
// Exit status 0 when every file passes; 1 when a file fails or none is found.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const SOURCES = "src/main/org/epics/archiverappliance";
// The web applications that serve pages: each address prefix with the folder or file of SOURCES that it serves.
const WEB_APPS = {
    mgmt: { "/ui/": "mgmt/staticcontent", "/ui/comm/": "staticcontent" },
    retrieval: { "/ui/": "retrieval/staticcontent", "/ui/js/menu.js": "mgmt/staticcontent/js/menu.js", "/ui/comm/": "staticcontent" },
};

const root = path.resolve(process.argv[2] ?? ".", SOURCES);
const failures = new Map();

const nameOf = (file) => path.relative(root, file);
const read = (file) => fs.readFileSync(file, "utf8");
const resolve = (address, base) => new URL(address, new URL(base, "http://localhost")).pathname;

function filesUnder(location) {
    if (!fs.statSync(location).isDirectory()) return [location];
    return fs.readdirSync(location, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name));
}

function fail(file, message) {
    if (!failures.has(file)) failures.set(file, new Set());
    failures.get(file).add(message);
}

// Maps each address that a web application serves to its file.
function layoutOf(places) {
    const layout = new Map();
    for (const [prefix, place] of Object.entries(places)) {
        const location = path.join(root, place);
        for (const file of filesUnder(location)) {
            layout.set(prefix + path.relative(location, file).split(path.sep).join("/"), file);
        }
    }
    return layout;
}

// Adds to classic the files that a web application loads as classic scripts: a script element without type="module", a
// worker started without options, whose address is relative to the page, and a script that such a worker imports, whose
// address is relative to the worker.
function findClassicScripts(app, layout, classic) {
    const addClassic = (file, address, base) => {
        const target = resolve(address, base);
        if (layout.has(target)) classic.add(layout.get(target));
        else fail(file, `${address} is not served: ${app} has no ${target}`);
        return target;
    };
    const pages = [...layout.keys()].filter((address) => address.endsWith(".html"));
    for (const page of pages) {
        for (const [, attributes] of read(layout.get(page)).matchAll(/<script\b([^>]*)>/g)) {
            const source = attributes.match(/\bsrc="([^"]+)"/);
            if (source && !/\btype="module"/.test(attributes)) addClassic(layout.get(page), source[1], page);
        }
    }
    const pageFolders = new Set(pages.map((page) => resolve(".", page)));
    for (const file of [...layout.values()].filter((each) => each.endsWith(".js"))) {
        for (const [, address] of read(file).matchAll(/\bnew Worker\(\s*"([^"]+)"\s*\)/g)) {
            for (const folder of pageFolders) {
                const worker = addClassic(file, address, folder);
                if (!layout.has(worker)) continue;
                for (const [, list] of read(layout.get(worker)).matchAll(/\bimportScripts\(([^)]*)\)/g)) {
                    for (const [, imported] of list.matchAll(/"([^"]+)"/g)) addClassic(layout.get(worker), imported, worker);
                }
            }
        }
    }
}

// Links one module with everything it imports and returns the files of that graph and the message of a name that is not
// exported. The message of Node does not say which file of the graph holds the import. An empty module stands in for a
// file that is not served or has failed; its exports are unknown, so the names of that graph are not judged.
async function link(app, layout, entry) {
    const modules = new Map();
    const load = (address) => {
        if (!modules.has(address)) modules.set(address, new vm.SourceTextModule(read(layout.get(address)), { identifier: address }));
        return modules.get(address);
    };
    let message = null;
    let complete = true;
    try {
        await load(entry).link((specifier, importer) => {
            const target = resolve(specifier, importer.identifier);
            if (!layout.has(target)) fail(layout.get(importer.identifier), `${specifier} is not served: ${app} has no ${target}`);
            if (layout.has(target) && !failures.has(layout.get(target))) return load(target);
            complete = false;
            return new vm.SourceTextModule("", { identifier: target });
        });
    } catch (error) {
        if (complete) message = `${error.name}: ${error.message}`;
    }
    return { file: layout.get(entry), files: [...modules.keys()].map((address) => layout.get(address)), message };
}

const layouts = Object.entries(WEB_APPS).map(([app, places]) => [app, layoutOf(places)]);
const classic = new Set();
for (const [app, layout] of layouts) findClassicScripts(app, layout, classic);

const scripts = filesUnder(root).filter((file) => file.endsWith(".js") && file.split(path.sep).includes("staticcontent"));
for (const file of scripts) {
    try {
        if (classic.has(file)) new vm.Script(read(file), { filename: file });
        else new vm.SourceTextModule(read(file), { identifier: file });
    } catch (error) {
        fail(file, `${error.name}: ${error.message}`);
    }
}

// A file that imports a failing file fails with the same message, so the smallest graphs are judged first and a failure
// that a file of the graph has already reported is left out.
for (const [app, layout] of layouts) {
    const modules = [...layout].filter(([, file]) => file.endsWith(".js") && !classic.has(file) && !failures.has(file));
    const links = [];
    for (const [address] of modules) links.push(await link(app, layout, address));
    links.sort((a, b) => a.files.length - b.files.length);
    for (const { file, files, message } of links) {
        if (message && !files.some((each) => failures.get(each)?.has(message))) fail(file, message);
    }
}

for (const [file, messages] of failures) {
    for (const message of messages) console.error(`served-scripts: ${nameOf(file)}: ${message}`);
}
if (scripts.length === 0) console.error(`served-scripts: no JavaScript file under ${root}`);
const classicCount = scripts.filter((file) => classic.has(file)).length;
console.log(`served-scripts: ${scripts.length - classicCount} modules and ${classicCount} classic scripts, ${failures.size} failed`);
process.exitCode = failures.size > 0 || scripts.length === 0 ? 1 : 0;
