let savedWords = [];

document.addEventListener('DOMContentLoaded', () => {
  loadSavedWords();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById('clear-all-btn').addEventListener('click', clearAllWords);
  document.getElementById('close-modal').addEventListener('click', closeModal);
  
  document.getElementById('word-modal').addEventListener('click', (e) => {
    if (e.target.id === 'word-modal') {
      closeModal();
    }
  });
}

function loadSavedWords() {
  chrome.storage.local.get(['savedWords'], (result) => {
    savedWords = result.savedWords || [];
    updateWordCount();
    renderWordsList();
  });
}

function updateWordCount() {
  const count = savedWords.length;
  document.getElementById('word-count').textContent = `${count} word${count !== 1 ? 's' : ''} saved`;
}

function renderWordsList() {
  const wordsList = document.getElementById('words-list');
  
  if (savedWords.length === 0) {
    wordsList.innerHTML = `
      <div class="empty-state">
        <h3>No words saved yet</h3>
        <p>Select words on any webpage to save them here!</p>
      </div>
    `;
    return;
  }
  
  wordsList.innerHTML = savedWords.map((word, index) => `
    <div class="word-item" data-word="${word}" data-index="${index}">
      <div class="word-text">${word}</div>
      <div class="word-actions">
        <button class="action-btn delete-btn" data-index="${index}">Delete</button>
      </div>
    </div>
  `).join('');
  
  addWordItemEventListeners();
}

function addWordItemEventListeners() {
  const wordItems = document.querySelectorAll('.word-item');
  
  wordItems.forEach(item => {
    const wordText = item.querySelector('.word-text');
    const deleteBtn = item.querySelector('.delete-btn');
    
    wordText.addEventListener('click', () => {
      const word = item.dataset.word;
      showWordDefinition(word);
    });
    
    deleteBtn.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      deleteWord(index);
    });
  });
}

function showWordDefinition(word) {
  const modal = document.getElementById('word-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalContent = document.getElementById('modal-content');
  
  modalTitle.textContent = word;
  modalContent.innerHTML = '<div style="text-align: center; color: #666;">Loading...</div>';
  modal.style.display = 'block';
  
  fetchWordDefinition(word);
}

async function fetchWordDefinition(word) {
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    const data = await response.json();
    
    const modalContent = document.getElementById('modal-content');
    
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
            html += '<div class="word-definition" style="margin-bottom: 20px; padding: 15px; border-left: 3px solid #4285f4; background: #f8f9fa; border-radius: 0 6px 6px 0;">';
            html += `<div class="part-of-speech" style="font-weight: bold; color: #333; margin-bottom: 10px; text-transform: capitalize;">${meaning.partOfSpeech || 'Unknown'}</div>`;
            
            // Add definitions with examples
            if (meaning.definitions && meaning.definitions.length > 0) {
              meaning.definitions.forEach((definition, defIndex) => {
                html += '<div style="margin-bottom: 15px; padding: 10px; background: white; border-radius: 4px;">';
                html += '<div style="font-weight: bold; color: #666; margin-bottom: 5px;">Definition:</div>';
                html += `<div class="definition" style="color: #555; line-height: 1.5;">${definition.definition}</div>`;
                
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
      
      modalContent.innerHTML = html;
    } else {
      modalContent.innerHTML = '<div style="text-align: center; color: #666;">No definition found</div>';
    }
  } catch (error) {
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = '<div style="text-align: center; color: #666;">Error loading definition</div>';
  }
}

function closeModal() {
  document.getElementById('word-modal').style.display = 'none';
}

function deleteWord(index) {
  if (confirm(`Are you sure you want to delete "${savedWords[index]}"?`)) {
    savedWords.splice(index, 1);
    chrome.storage.local.set({ savedWords }, () => {
      updateWordCount();
      renderWordsList();
    });
  }
}

function clearAllWords() {
  if (confirm('Are you sure you want to delete all saved words? This action cannot be undone.')) {
    savedWords = [];
    chrome.storage.local.set({ savedWords }, () => {
      updateWordCount();
      renderWordsList();
    });
  }
}



document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
      console.log('Escape key pressed!');
      closeModal();
  }
});