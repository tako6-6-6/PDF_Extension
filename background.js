// =========================================================================
// i made this js file to check if the opened file is a PDF and redirect to my custom PDF viewer
// =========================================================================


chrome.tabs.onUpdated.addListener(function(tab_Id, change_Info, tab) {
    if (change_Info.url && change_Info.url.toLowerCase().includes('.pdf')) { 
        var Extension_viewer_Url = chrome.runtime.getURL('viewer.html');
        // to prevent infinite loop
        if (change_Info.url.startsWith(Extension_viewer_Url) === true) {
            return;
        }

        // making the URL  to open file inside my extension
        var target_Url = Extension_viewer_Url + '?file=' + encodeURIComponent(change_Info.url);
        
        
        chrome.tabs.update(tab_Id, { url: target_Url });
    }
});