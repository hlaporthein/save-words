document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('view-saved-words').addEventListener('click', () => {
    chrome.tabs.create({
      url: chrome.runtime.getURL('saved-words.html')
    });
  });
  
  document.getElementById('author-profile').addEventListener('click', () => {
    chrome.tabs.create({
      url: 'https://github.com/hlaporthein'
    });
  });
});
