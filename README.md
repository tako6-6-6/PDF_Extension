###   PDF Sentence Navigator (Chrome Extension)

A Chrome Extension that opens PDF files in a custom viewer and let you navigate through the document sentence by sentence using keyboard.
## Why a custom PDF viewer?
as we all know Chrome has built in PDF viewer, but there is no API to intercept TAb inside it or to know which sentence is currently visible. Chrome also does not allow oerridinginjecting conent scripts into its native PDF viewer.
thats why i use PDF.js and build text layer, so i can have full access to the DOM ,keyboard event and text content.

## Main_logic
1. background.js
runs as a server worker. Whenever tab's URL changes and contains .pdf, it effectively  redirecting the pdf to  my custom viewer. A check is included to avoid an infinite redirect loop (it ignores URLs that already point to viewer.html).
2. Viewer.html & viewer.js
Uses pdf.js to render each page, so the PDF looks exactly as it would in any normal voewer.
on top of those rendered pages it build  an invisile text laye, its selectable, which is what allows sentences to highlight.
it walks through every span and groups them into sentences.
it also has logic to slecet and move through sentences using keyboard.
3. popup.html
it just have  instruction how to use this extension.

## Features
1. Automatically detect when opened  file is .pdf and navigate it to a custom pdf viewer.
2. Renders the PDF pages as images plus an invisible, selectable text layer on top (so text can be selected/highlighted, but the visuals stay identical to the original PDF).
3.Splits the extracted text into sentences using a custom heuristic that:
4. Detects real sentence-ending punctuation (., !, ?).
Ignores periods that belong to known abbreviations (Mr., Dr., e.g., etc., etc.) or decimal numbers (3.14).
Detects paragraph/block breaks using vertical spacing between text lines, even when there's no punctuation (e.g. titles, addresses).
5. Keyboard navigation:
Tab → jump to the next sentence.
Shift + Tab → jump to the previous sentence.
6. The active sentence is highlighted via text selection directly on the PDF page.

## How to use this extension
1. Install all the files.
2. Go to the Chrome browser.
3. Click on Manage Extensions.
4. Turn on Developer mode.
5. Load the extension by uploading these files.
6. Click on Details and make sure "Allow access to file URLs" is on.
7. You'll now see a small PDF extension icon in your browser.
8. Open any PDF document either from your computer or from a web source and it will automatically navigate to the new PDF viewer.
9. Highlight and navigate through the document using the extension.
10. If you don't remember how to use it, click on the extension icon to see the instructions.

