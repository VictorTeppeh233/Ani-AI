import { useState, useEffect, useRef } from 'react';
import { ImagePlus, Send, Sparkles, X } from 'lucide-react';
import './index.css';

function App() {
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Fetch models on mount
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch('http://localhost:11434/api/tags');
        const data = await res.json();
        if (data.models && data.models.length > 0) {
          setModels(data.models);
          // Auto-select gemma if available, otherwise first model
          const gemmaModel = data.models.find(m => m.name.toLowerCase().includes('gemma'));
          setSelectedModel(gemmaModel ? gemmaModel.name : data.models[0].name);
        }
      } catch (err) {
        console.error('Error fetching models:', err);
      }
    };
    fetchModels();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      // Get base64 string without data:image/xxx;base64, prefix for Ollama
      const base64String = event.target.result.split(',')[1];
      setImage({
        file,
        preview: event.target.result,
        base64: base64String
      });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() && !image) return;
    if (!selectedModel) {
      alert("Please ensure Ollama is running and models are available.");
      return;
    }

    const newMessage = {
      role: 'user',
      content: input,
      image: image ? image.preview : null
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');
    setIsTyping(true);

    const currentImage = image?.base64;
    setImage(null); // Clear image after sending

    try {
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          prompt: newMessage.content,
          images: currentImage ? [currentImage] : undefined,
          stream: true
        })
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = { role: 'assistant', content: '' };
      
      // Add empty assistant message initially
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');
        
        for (const line of lines) {
          const parsed = JSON.parse(line);
          if (parsed.response) {
            assistantMessage.content += parsed.response;
            setMessages(prev => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = { ...assistantMessage };
              return newMessages;
            });
          }
        }
      }
    } catch (error) {
      console.error('Error generating response:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Ensure Ollama is running and CORS is enabled.' }]);
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header glass-panel">
        <h1><Sparkles size={24} /> AI Study Mate</h1>
        <div className="model-selector">
          <select 
            value={selectedModel} 
            onChange={(e) => setSelectedModel(e.target.value)}
          >
            {models.length === 0 ? (
              <option value="">No models found...</option>
            ) : (
              models.map(m => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))
            )}
          </select>
        </div>
      </header>

      <main className="chat-container glass-panel">
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-secondary)' }}>
            <h2>Welcome to AI Study Mate</h2>
            <p>Ask a question or upload an image to start learning!</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.role}`}>
              <div className="message-content">
                {msg.image && (
                  <img src={msg.image} alt="User upload" className="message-image" />
                )}
                {/* Basic markdown rendering can be added, for now just pre-wrap text */}
                <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
              </div>
            </div>
          ))
        )}
        
        {isTyping && (
          <div className="message bot">
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <form className="input-area glass-panel" onSubmit={handleSubmit}>
        <div className="image-upload-wrapper">
          <input 
            type="file" 
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageUpload}
          />
          <button 
            type="button"
            className={`icon-button ${image ? 'active' : ''}`}
            onClick={() => fileInputRef.current.click()}
            title="Upload Image"
          >
            <ImagePlus size={20} />
          </button>
          
          {image && (
            <div className="image-preview">
              <button type="button" className="remove-image" onClick={removeImage}>
                <X size={12} />
              </button>
              <img src={image.preview} alt="Preview" />
            </div>
          )}
        </div>

        <div className="text-input-wrapper">
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask anything or provide an image..."
            rows={1}
          />
          <button 
            type="submit" 
            className="send-button"
            disabled={(!input.trim() && !image) || isTyping}
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default App;
