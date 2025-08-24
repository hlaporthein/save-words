let saveIcon = null;
let selectedText = '';
let isPopupOpen = false;

function createSaveIcon() {
  if (saveIcon) {
    document.body.removeChild(saveIcon);
  }
  
  saveIcon = document.createElement('div');
  saveIcon.id = 'save-words-icon';
  saveIcon.innerHTML = '💾';
  saveIcon.style.cssText = `
    position: fixed;
    background: #4285f4;
    color: white;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 20px;
    z-index: 10000;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    transition: all 0.2s ease;
    user-select: none;
    pointer-events: auto;
  `;
  
  saveIcon.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    showWordPopup();
  });
  
  saveIcon.addEventListener('mouseenter', () => {
    saveIcon.style.transform = 'scale(1.1)';
  });
  
  saveIcon.addEventListener('mouseleave', () => {
    saveIcon.style.transform = 'scale(1)';
  });
  
  document.body.appendChild(saveIcon);
}

function showWordPopup() {
  if (!selectedText.trim() || isPopupOpen) return;
  
  isPopupOpen = true;
  
  const popup = document.createElement('div');
  popup.id = 'word-popup';
  
  const iconRect = saveIcon.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  
  let left = iconRect.left;
  let top = iconRect.top - 220;
  
  // Adjust positioning for wider popup
  if (left + 640 > viewportWidth) {
    left = viewportWidth - 660;
  }
  
  if (top < 20) {
    top = iconRect.bottom + 20;
  }
  
  popup.style.cssText = `
    position: fixed;
    top: ${top}px;
    left: ${left}px;
    width: 640px;
    height: 70vh;
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    z-index: 10001;
    font-family: Arial, sans-serif;
    user-select: none;
    display: flex;
    flex-direction: column;
  `;
  
  popup.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding: 20px 20px 0 20px;">
      <h3 style="margin: 0; color: #333;">${selectedText}</h3>
      <div style="display: flex; gap: 15px; align-items: center;">
        <button id="save-word-btn" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #4285f4; padding: 5px; border-radius: 4px; transition: all 0.2s ease;" title="Save word">💾</button>
        <button id="close-popup" style="background: none; border: none; font-size: 20px; cursor: pointer; color: #666;">×</button>
      </div>
    </div>
    <div id="word-content" style="flex: 1; overflow-y: auto; padding: 0 20px 20px 20px;">
      <div style="text-align: center; color: #666;">Loading...</div>
    </div>
  `;
  
  document.body.appendChild(popup);
  
  document.getElementById('close-popup').addEventListener('click', () => {
    closePopup();
  });
  
  const saveBtn = document.getElementById('save-word-btn');
  saveBtn.addEventListener('click', () => {
    saveWord(selectedText);
    closePopup();
  });
  
  saveBtn.addEventListener('mouseenter', () => {
    saveBtn.style.transform = 'scale(1.1)';
    saveBtn.style.color = '#2d5aa0';
  });
  
  saveBtn.addEventListener('mouseleave', () => {
    saveBtn.style.transform = 'scale(1)';
    saveBtn.style.color = '#4285f4';
  });
  
  fetchWordDefinition(selectedText);
  
  setTimeout(() => {
    document.addEventListener('click', handleOutsideClick);
  }, 100);
}

function handleOutsideClick(e) {
  const popup = document.getElementById('word-popup');
  const icon = document.getElementById('save-words-icon');
  
  if (popup && !popup.contains(e.target) && !icon.contains(e.target)) {
    closePopup();
  }
}

function closePopup() {
  const popup = document.getElementById('word-popup');
  if (popup) {
    document.body.removeChild(popup);
  }
  isPopupOpen = false;
  document.removeEventListener('click', handleOutsideClick);
}

async function fetchWordDefinition(word) {
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    const data = await response.json();
    
    const contentDiv = document.getElementById('word-content');
    if (!contentDiv) return;
    
    if (Array.isArray(data) && data.length > 0) {
      let html = '';
      
      // Add phonetics and audio section from the first entry
      const firstEntry = data[0];
      if (firstEntry.phonetics && firstEntry.phonetics.length > 0) {
        html += '<div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 6px;">';
        html += '<h4 style="margin: 0 0 15px 0; color: #333;">Pronunciation</h4>';
        
        // Find UK and US pronunciations
        const ukPhonetic = firstEntry.phonetics.find(p => p.audio && p.audio.includes('-uk-'));
        const usPhonetic = firstEntry.phonetics.find(p => p.audio && p.audio.includes('-us-'));
        
        if (ukPhonetic) {
          html += '<div style="margin-bottom: 10px;">';
          html += '<div style="font-weight: bold; color: #333; margin-bottom: 5px;">🇬🇧 UK</div>';
          html += `<div style="color: #666; margin-bottom: 5px;">${ukPhonetic.text || 'N/A'}</div>`;
          if (ukPhonetic.audio) {
            html += `<audio controls preload="metadata" style="width: 100%; height: 30px;"><source src="${ukPhonetic.audio}" type="audio/mpeg">Your browser does not support the audio element.</audio>`;
          }
          html += '</div>';
        }
        
        if (usPhonetic) {
          html += '<div style="margin-bottom: 10px;">';
          html += '<div style="font-weight: bold; color: #333; margin-bottom: 5px;">🇺🇸 US</div>';
          html += `<div style="color: #666; margin-bottom: 5px;">${usPhonetic.text || 'N/A'}</div>`;
          if (usPhonetic.audio) {
            html += `<audio controls preload="metadata" style="width: 100%; height: 30px;"><source src="${usPhonetic.audio}" type="audio/mpeg">Your browser does not support the audio element.</audio>`;
          }
          html += '</div>';
        }
        
        // If no specific UK/US found, show all available phonetics
        if (!ukPhonetic && !usPhonetic) {
          firstEntry.phonetics.forEach((phonetic, index) => {
            if (phonetic.text) {
              html += '<div style="margin-bottom: 10px;">';
              html += `<div style="font-weight: bold; color: #333; margin-bottom: 5px;">Pronunciation ${index + 1}</div>`;
              html += `<div style="color: #666; margin-bottom: 5px;">${phonetic.text}</div>`;
              if (phonetic.audio) {
                html += `<audio controls preload="metadata" style="width: 100%; height: 30px;"><source src="${phonetic.audio}" type="audio/mpeg">Your browser does not support the audio element.</audio>`;
              }
              html += '</div>';
            }
          });
        }
        
        html += '</div>';
      }
      
      // Add meanings section - combine all entries
      html += '<div style="margin-bottom: 20px;">';
      html += '<h4 style="margin: 0 0 15px 0; color: #333;">Meanings</h4>';
      
      data.forEach((entry, entryIndex) => {
        if (entry.meanings && entry.meanings.length > 0) {
          entry.meanings.forEach((meaning, meaningIndex) => {
            html += '<div style="margin-bottom: 20px; padding: 15px; border-left: 3px solid #4285f4; background: #f8f9fa; border-radius: 0 6px 6px 0;">';
            html += `<div style="font-weight: bold; color: #333; margin-bottom: 10px; text-transform: capitalize;">${meaning.partOfSpeech || 'Unknown'}</div>`;
            
            // Add definitions with examples
            if (meaning.definitions && meaning.definitions.length > 0) {
              meaning.definitions.forEach((definition, defIndex) => {
                html += '<div style="margin-bottom: 15px; padding: 10px; background: white; border-radius: 4px;">';
                html += '<div style="font-weight: bold; color: #666; margin-bottom: 5px;">Definition:</div>';
                html += `<div style="color: #555; line-height: 1.5;">${definition.definition}</div>`;
                
                // Add example if available
                if (definition.example) {
                  html += '<div style="margin-top: 10px;">';
                  html += '<div style="font-weight: bold; color: #666; margin-bottom: 5px;">Example:</div>';
                  html += `<div style="color: #777; font-style: italic; padding: 8px; background: #f0f0f0; border-radius: 4px; border-left: 2px solid #4285f4;">${definition.example}</div>`;
                  html += '</div>';
                }
                
                html += '</div>';
              });
            }
            
            // Add synonyms at meaning level
            if (meaning.synonyms && meaning.synonyms.length > 0) {
              html += '<div style="margin-bottom: 15px;">';
              html += '<div style="font-weight: bold; color: #666; margin-bottom: 5px;">Synonyms:</div>';
              html += `<div style="color: #777; line-height: 1.4;">${meaning.synonyms.slice(0, 8).join(', ')}${meaning.synonyms.length > 8 ? '...' : ''}</div>`;
              html += '</div>';
            }
            
            // Add antonyms at meaning level
            if (meaning.antonyms && meaning.antonyms.length > 0) {
              html += '<div style="margin-bottom: 15px;">';
              html += '<div style="font-weight: bold; color: #666; margin-bottom: 5px;">Antonyms:</div>';
              html += `<div style="color: #777; line-height: 1.4;">${meaning.antonyms.slice(0, 5).join(', ')}${meaning.antonyms.length > 5 ? '...' : ''}</div>`;
              html += '</div>';
            }
            
            html += '</div>';
          });
        }
      });
      
      html += '</div>';
      
      // Add origin if available
      if (firstEntry.origin) {
        html += '<div style="margin-bottom: 20px; padding: 15px; background: #fff3cd; border-radius: 6px; border-left: 3px solid #ffc107;">';
        html += '<h4 style="margin: 0 0 10px 0; color: #856404;">Word Origin</h4>';
        html += `<div style="color: #856404; line-height: 1.5;">${firstEntry.origin}</div>`;
        html += '</div>';
      }
      
      contentDiv.innerHTML = html;
    } else {
      contentDiv.innerHTML = '<div style="text-align: center; color: #666;">No definition found</div>';
    }
  } catch (error) {
    const contentDiv = document.getElementById('word-content');
    if (contentDiv) {
      contentDiv.innerHTML = '<div style="text-align: center; color: #666;">Error loading definition</div>';
    }
  }
}

function saveWord(word) {
  chrome.storage.local.get(['savedWords'], (result) => {
    const savedWords = result.savedWords || [];
    if (!savedWords.includes(word)) {
      savedWords.push(word);
      chrome.storage.local.set({ savedWords }, () => {
        showNotification('Word saved successfully!');
      });
    } else {
      showNotification('Word already saved!');
    }
  });
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4caf50;
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    z-index: 10002;
    font-family: Arial, sans-serif;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 3000);
}

function handleSelection() {
  const selection = window.getSelection();
  const text = selection.toString().trim();
  
  if (text && text.length > 0 && text.length < 50) {
    selectedText = text;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    if (rect.width > 0 && rect.height > 0) {
      createSaveIcon();
      saveIcon.style.top = `${rect.bottom + window.scrollY + 10}px`;
      saveIcon.style.left = `${rect.left + window.scrollX}px`;
      saveIcon.style.display = 'flex';
    }
  } else {
    if (saveIcon) {
      saveIcon.style.display = 'none';
    }
  }
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

const debouncedHandleSelection = debounce(handleSelection, 100);

document.addEventListener('selectionchange', debouncedHandleSelection);
document.addEventListener('mouseup', debouncedHandleSelection);
document.addEventListener('keyup', debouncedHandleSelection);
