document.addEventListener('DOMContentLoaded', () => {
    const inputTextarea = document.getElementById('inputText');
    const enhanceButton = document.getElementById('enhanceButton');
    const resultDiv = document.getElementById('result');

    // 1. Try to get selected text from the page when the popup opens
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.scripting.executeScript(
            {
                target: { tabId: tabs[0].id },
                func: () => window.getSelection().toString()
            },
            (injectionResults) => {
                if (injectionResults && injectionResults[0] && injectionResults[0].result) {
                    inputTextarea.value = injectionResults[0].result;
                    resultDiv.textContent = 'Text loaded. Click Enhance!';
                } else {
                    resultDiv.textContent = 'No text selected. Please type or paste.';
                }
            }
        );
    });

    // 2. Handle the Enhance button click
    enhanceButton.addEventListener('click', () => {
        const textToEnhance = inputTextarea.value.trim();

        if (textToEnhance.length === 0) {
            resultDiv.textContent = 'Please enter some text to enhance.';
            return;
        }

        resultDiv.textContent = 'Enhancing... Please wait.';
        enhanceButton.disabled = true;

        // Send the text to the service worker (background script)
        chrome.runtime.sendMessage({ action: 'enhanceText', text: textToEnhance }, (response) => {
            enhanceButton.disabled = false;
            if (response.error) {
                resultDiv.textContent = 'Error: ' + response.error;
            } else {
                resultDiv.textContent = response.enhancedText;
            }
        });
    });
});