// The alert of a tab is the paragraph that is a direct child of the tab host; panels inside the tab (the fit panel, the derived
// signal) carry alerts of their own, so a selector that searches the whole host matches more than one element.
'use strict';

const TAB_ALERT = ':scope > p.error[role="alert"]';

/** The locator of the tab's own alert paragraph under host. */
function tabAlert(host) {
    return host.locator(TAB_ALERT);
}

module.exports = { tabAlert, TAB_ALERT };
