import * as pdf_js_Lib from './pdf.js/pdf.mjs';

pdf_js_Lib.GlobalWorkerOptions.workerSrc = './pdf.js/pdf.worker.mjs';

var txt_array = [];
var txt_index = -1;

const urlParams = new URLSearchParams(window.location.search);
let pdf_Url = urlParams.get('file');

if (pdf_Url) {
    

    pdf_js_Lib.getDocument({ url: pdf_Url }).promise.then(function(pdf) {
        var container = document.getElementById('pdf_cont');
        var numPages = pdf.numPages;
        
        function loadPage(pageNumber) {
            if (pageNumber > numPages) {
                extractSentences();
                return;
            }

            pdf.getPage(pageNumber).then(function(page) {
                var viewport = page.getViewport({ scale: 1.5 });
                
                var pageDiv = document.createElement('div');
                pageDiv.className = 'page';
                pageDiv.style.position = 'relative';
                pageDiv.style.width = viewport.width + 'px';
                pageDiv.style.height = viewport.height + 'px';
                container.appendChild(pageDiv);

                var canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                pageDiv.appendChild(canvas);

                var renderContext = {
                    canvasContext: canvas.getContext('2d'),
                    viewport: viewport
                };
                
                page.render(renderContext).promise.then(function() {
                    return page.getTextContent();
                }).then(function(textContent) {
                    
                    var text_LayerDiv = document.createElement('div');
                    text_LayerDiv.className = 'text_Layer';
                    text_LayerDiv.style.width = viewport.width + 'px';
                    text_LayerDiv.style.height = viewport.height + 'px';
                    text_LayerDiv.style.color = 'transparent'; 
                    pageDiv.appendChild(text_LayerDiv);

                    textContent.items.forEach(function(item) {
                        if (item.str.trim().length > 0) {
                            var span = document.createElement('span');
                            span.innerText = item.str + " ";
                            
                            var transform = item.transform;
                            span.style.left = (transform[4] * viewport.scale) + 'px';
                            span.style.top = (viewport.height - (transform[5] * viewport.scale) - (transform[0] * viewport.scale)) + 'px';
                            span.style.fontFamily = item.fontName;
                            span.style.fontSize = (transform[0] * viewport.scale) + 'px';
                        
                            text_LayerDiv.appendChild(span);
                        }
                    });

                    loadPage(pageNumber + 1);
                });
            });
        }


        var known_Abbreviations = [
            "mr.", "mrs.", "ms.", "dr.", "prof.", "st.", "vs.",
            "e.g.", "i.e.", "etc.", "fig.", "no."
        ];


        function isRealSentenceEnd(text, punctIndex) {
            var punct = text.charAt(punctIndex);

            if (punct === '.') {

            
                if (punctIndex + 1 < text.length) {
                    var nextChar = text.charAt(punctIndex + 1);

                    if (nextChar >= '0' && nextChar <= '9') {
                        return false;
                    }

                    if (nextChar === nextChar.toLowerCase() && nextChar !== nextChar.toUpperCase()) {
                       
                        return false;
                    }
                }

              
                if (endsWithKnownAbbreviation(text, punctIndex)) {
                    return false;
                }
            }

            return true;
        }

     
        function endsWithKnownAbbreviation(text, punctIndex) {
            var wordStart = punctIndex;

            for (var i = punctIndex; i >= 0; i--) {
                var currentChar = text.charAt(i);
                if (currentChar === ' ') {
                    wordStart = i + 1;
                    break;
                }
                wordStart = i;
            }

            var word = text.substring(wordStart, punctIndex + 1).toLowerCase();

            for (var j = 0; j < known_Abbreviations.length; j++) {
                if (word === known_Abbreviations[j]) {
                    return true;
                }
            }

            return false;
        }

        function extractSentences() {
            var allSpans = Array.from(document.querySelectorAll('.text_Layer span'));
            if (allSpans.length === 0) return;

            var currentSentence = { startSpan: allSpans[0], startOffset: 0 };

            for (let i = 0; i < allSpans.length; i++) {
                var span = allSpans[i];
                var text = span.innerText;

                
                if (i > 0) {
                    var prevSpan = allSpans[i - 1];
                    var prevTop = parseFloat(prevSpan.style.top);
                    var prevFontSize = parseFloat(prevSpan.style.fontSize);
                    var currentTop = parseFloat(span.style.top);

                
                    var verticalGap = currentTop - (prevTop + prevFontSize);

                    var gapThreshold = prevFontSize * 0.5;

                    var hasUnclosedText = false;
                    if (currentSentence.startSpan !== prevSpan) {
                        hasUnclosedText = true;
                    } else if (currentSentence.startOffset < prevSpan.innerText.length) {
                        hasUnclosedText = true;
                    }

                    if (verticalGap > gapThreshold && hasUnclosedText === true) {
                        txt_array.push({
                            startNode: currentSentence.startSpan.firstChild,
                            startOffset: currentSentence.startOffset,
                            endNode: prevSpan.firstChild,
                            endOffset: prevSpan.innerText.length
                        });

                        currentSentence = { startSpan: span, startOffset: 0 };
                    }
                }

                
                var endOffset = -1;

                for (var charIndex = 0; charIndex < text.length; charIndex++) {
                    var ch = text.charAt(charIndex);

                    if (ch === '.' || ch === '!' || ch === '?') {
                        if (isRealSentenceEnd(text, charIndex)) {
                            endOffset = charIndex + 1;
                            break;
                        }
                    }
                }

                if (endOffset !== -1) {
                    txt_array.push({
                        startNode: currentSentence.startSpan.firstChild,
                        startOffset: currentSentence.startOffset,
                        endNode: span.firstChild,
                        endOffset: endOffset
                    });

                    if (endOffset < text.length) {
                        currentSentence = { startSpan: span, startOffset: endOffset };
                    } else if (i + 1 < allSpans.length) {

                        currentSentence = { startSpan: allSpans[i + 1], startOffset: 0 };
                    }
                }
            }
            console.log("System found real sentences:", txt_array.length);
        }

        loadPage(1);

    }).catch(function(error) {
        console.error("PDF Error:", error);
    });
}

// navigation using Tab & Tab+SHIFT keys
document.addEventListener('keydown', function(e) {
    if (txt_array.length === 0) return;

    if (e.key === 'Tab') {
        e.preventDefault(); 

        if (e.shiftKey) {
            txt_index--;
            if (txt_index < 0) txt_index = txt_array.length - 1;
        } else {
            txt_index++;
            if (txt_index >= txt_array.length) txt_index = 0;
        }

        var sentence = txt_array[txt_index];
        
        
        var range = document.createRange();
        try {
            range.setStart(sentence.startNode, sentence.startOffset);
            range.setEnd(sentence.endNode, sentence.endOffset);
            
            var selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);

            
            sentence.startNode.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch(err) {
            console.log("error!");
        }
    }
});
// Show or hide the popup
document.addEventListener("dblclick", async (event) => {
  const popup = document.getElementById("word-popup");
  const word = window.getSelection().toString().trim().replace(/[.,;:!?()"]/g, "");

  if (word === "" || word.includes(" ")) return; // only single words

  popup.style.left = event.clientX + "px";
  popup.style.top = (event.clientY + 15) + "px";
  popup.textContent = "Loading...";
  popup.style.display = "block";

  const translation = await getTranslation(word);
  const definition = await getDefinition(word);
  popup.textContent = word + "\n\n" + translation + "\n\n" + definition;
});

document.addEventListener("click", () => {
  document.getElementById("word-popup").style.display = "none";
});

async function getTranslation(word) {
  try {
    const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(word) + "&langpair=en%7Cka";
    const response = await fetch(url);
    const data = await response.json();
    return data.responseData.translatedText;
  } catch (error) {
    return "Translation not available";
  }
}

async function getDefinition(word) {
  try {
    const url = "https://api.dictionaryapi.dev/api/v2/entries/en/" + word.toLowerCase();
    const response = await fetch(url);
    const data = await response.json();
    return data[0].meanings[0].definitions[0].definition;
  } catch (error) {
    return "Definition not found";
  }
}
