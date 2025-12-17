// ** CRITICAL: REPLACE THIS WITH YOUR ACTUAL GEMINI API KEY **
import { GEMINI_API } from './config.js';

const GEMINI_API_KEY = GEMINI_API;
const API_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const CONTEXT_MENU_ID = "enhanceTextMenu";

// --- CORE FUNCTIONALITY ---

// A. Self-Contained Loading Indicator HTML with embedded CSS
// This HTML string MUST be passed as an argument to showLoadingIndicator.
const LOADING_INDICATOR_HTML = `
    <div id="gemini-loading-indicator" style="
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 2147483647; /* Maximum z-index to ensure visibility */
        color: white;
        font-size: 20px;
        font-family: sans-serif;
        text-shadow: 1px 1px 2px black;
    ">
        <div style="
            border: 4px solid #f3f3f3;
            border-top: 4px solid #3498db;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            animation: gemini-spin 1s linear infinite; /* Referencing the keyframes below */
            margin-right: 15px;
        "></div>
        Enhancing text...
        <style>
            @keyframes gemini-spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
    </div>
`;


/**
 * Content script function to show the loading indicator.
 * @param {string} selectedText - The text being enhanced (used for logging).
 * @param {string} indicatorHtml - The HTML string for the loading indicator. (NEW REQUIRED ARGUMENT)
 */
function showLoadingIndicator(selectedText, indicatorHtml) {
    // 1. Log the action
    console.log(`Starting enhancement for: "${selectedText.substring(0, 50)}..."`);
    
    // 2. Remove any existing indicator to prevent duplicates
    let indicator = document.getElementById('gemini-loading-indicator');
    if (indicator) {
        indicator.remove();
    }

    // 3. Insert the new indicator using the passed HTML string
    document.body.insertAdjacentHTML('beforeend', indicatorHtml);
}

/**
 * Content script function to hide the loading indicator.
 */
function hideLoadingIndicator() {
    const indicator = document.getElementById('gemini-loading-indicator');
    if (indicator) {
        indicator.remove();
    }
}


/**
 * Content script function to replace the selected text.
 */
function replaceSelectedText(newText) {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents(); 
        range.insertNode(document.createTextNode(newText)); 
        selection.removeAllRanges(); 
        console.log("Text enhanced and replaced!");
    } else {
        console.warn("Could not replace text because the selection was lost. Displaying the enhanced text in an alert instead.");
        alert("Enhanced Text: \n\n" + newText);
    }
}


// B. Gemini API Call Function (Needs to be defined globally)
async function fetchEnhancedText(text) {
    // 1. Replace this with the URL Render gives you after deployment
    const RENDER_SERVICE_URL = "https://text-enhancer-extention.onrender.com/enhance";

    try {
        const response = await fetch(RENDER_SERVICE_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json' 
            },
            // We only send the text. 
            // The Prompt and API Key stay safe on the Render server.
            body: JSON.stringify({ text: text })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Server error: ${response.status}`);
        }

        const data = await response.json();
        
        // Return the enhanced text sent back from your Render backend
        return data.enhancedText;

    } catch (e) {
        console.error("Fetch Error:", e);
        throw new Error("Connection to Text Enhancer failed. Is the server awake?");
    }
}

// C. Common Enhancement and Replacement Logic (CORRECTED)
function runEnhancement(selectedText, tabId) {
    
    // 1. SHOW LOADING INDICATOR - The FIX is to pass the HTML string as an argument
    chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: showLoadingIndicator,
        args: [selectedText, LOADING_INDICATOR_HTML] // <-- CRITICAL FIX APPLIED HERE
    });
    
    // 2. Fetch the enhanced text
    fetchEnhancedText(selectedText)
        .then(enhancedText => {
            // 3. HIDE LOADING INDICATOR
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: hideLoadingIndicator
            });

            // 4. Replace the text on the page
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: replaceSelectedText, 
                args: [enhancedText]
            });
        })
        .catch(error => {
            // 5. HIDE LOADING INDICATOR on error
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: hideLoadingIndicator
            });
            
            // 6. Alert the user about the error
            console.error("Gemini API Error:", error);
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: (msg) => {
                    alert('Enhancement Error: ' + msg);
                },
                args: [error.message || "Failed to enhance text."]
            });
        });
}


// --- CHROME EVENT LISTENERS (UNCHANGED) ---

// 1. CONTEXT MENU CREATION 
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: CONTEXT_MENU_ID,
        title: "✨ Enhance Text with Text Enhancer",
        contexts: ["selection"] 
    });
});

// 2. CONTEXT MENU CLICK HANDLER 
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === CONTEXT_MENU_ID && info.selectionText) {
        runEnhancement(info.selectionText, tab.id);
    }
});

// 3. KEYBOARD SHORTCUT COMMAND LISTENER 
chrome.commands.onCommand.addListener((command) => {
    if (command === "enhance-selected-text") {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const activeTab = tabs[0];
            chrome.scripting.executeScript(
                {
                    target: { tabId: activeTab.id },
                    func: () => window.getSelection().toString()
                },
                (injectionResults) => {
                    const selectedText = injectionResults?.[0]?.result;
                    if (selectedText) {
                        runEnhancement(selectedText, activeTab.id);
                    } else {
                        chrome.scripting.executeScript({
                            target: { tabId: activeTab.id },
                            func: () => {
                                alert('Please select some text before using Ctrl+M.');
                            }
                        });
                    }
                }
            );
        });
    }
});