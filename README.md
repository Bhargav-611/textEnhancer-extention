# ✨ Text Enhancer (Chrome Extension)

A lightweight Google Chrome extension that uses the **Gemini AI API** to instantly enhance selected text for clarity, professionalism, and impact.



## 🚀 Features

* **Popup UI:** Paste text and click "Enhance" to see results instantly.
* **Context Menu:** Highlight text on any website, right-click, and select "Enhance Text with Gemini" to replace it directly.
* **Keyboard Shortcut:** Select text and press `Ctrl + M` (or `Cmd + M` on Mac) for a lightning-fast AI upgrade.
* **Native Replacement:** The AI-enhanced text replaces your selection directly on the webpage.

---

## 🛠️ Installation

### 1. Prerequisites
* A **Google Gemini API Key**. You can get one for free at [Google AI Studio](https://aistudio.google.com/).
* **Google Chrome** browser.

### 2. Setup
1.  **Clone or download** this repository to your local machine.
2.  Open `service-worker.js` and replace `YOUR_GEMINI_API_KEY` with your actual API key.
3.  Open Chrome and navigate to `chrome://extensions`.
4.  Enable **"Developer mode"** (toggle switch in the top-right corner).
5.  Click **"Load unpacked"** and select the folder containing the extension files.

---

## 📖 Usage

### Method 1: The Popup
1.  Click the extension icon in your toolbar.
2.  Type or paste text into the box.
3.  Click **✨ Enhance Text**.

### Method 2: Right-Click (Context Menu)
1.  Highlight any text on a webpage.
2.  Right-click and select **✨ Enhance Text with Gemini**.
3.  Wait a moment; the text will automatically update!

### Method 3: Keyboard Shortcut
1.  Highlight text.
2.  Press `Ctrl + M` (Windows/Linux) or `Command + M` (Mac).

---

## 📁 File Structure

| File | Description |
| :--- | :--- |
| `manifest.json` | Extension configuration and permissions. |
| `popup.html` | The user interface for the extension popup. |
| `popup.js` | Logic for handling UI interactions. |
| `service-worker.js` | Background script that handles API calls and context menus. |

---

## 🔑 API Key Configuration

To keep your API key secure, this project uses an environment-based configuration.

1. Create a `.env` file in the root directory.
2. Add your key: `GEMINI_API_KEY=your_key_here`.
3. Before loading the extension, ensure the key is transferred to `config.js` (see Setup below).

> **Note:** Never commit your `.env` file to version control. It is already included in the `.gitignore`.

---

## 🛡️ Privacy & Security
This extension communicates directly with Google's Gemini API. Your API key is stored locally in your extension files. For security, never share your API key or commit it to a public GitHub repository without using environment variables or a secure storage method.

## 🤝 Contributing
Contributions are welcome! Feel free to open an issue or submit a pull request.

## 📄 License
This project is licensed under the MIT License.
