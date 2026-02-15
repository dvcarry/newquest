import { useState, useEffect } from 'react';
import './RandomReplica.css';

// Типы прямо в компоненте
interface Replica {
  id: number;
  text: string;
  topics: string;
  types: string; // JSON строка с массивом типов
}

interface ReplicaResponse {
  status: string;
  data: {
    replica: Replica;
  };
}

// API сервис прямо в компоненте
const API_BASE_URL = 'http://localhost:5048/api';

const fetchRandomReplica = async (type?: string): Promise<ReplicaResponse> => {
  const url = type 
    ? `${API_BASE_URL}/replicas/random-by-type?type=${encodeURIComponent(type)}`
    : `${API_BASE_URL}/replicas/random`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data = await response.json();
  return data;
};

const RandomReplica = () => {
  const [replica, setReplica] = useState<Replica | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [addedTexts, setAddedTexts] = useState<string[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editText, setEditText] = useState('');
  const [editTopics, setEditTopics] = useState('');
  const [editTypes, setEditTypes] = useState<string[]>([]);

  const loadRandomReplica = async () => {
    setLoading(true);
    setError(null);
    setAddedTexts([]); // Очищаем все добавленные тексты
    setIsFinished(false); // Сбрасываем состояние завершения
    
    try {
      const response = await fetchRandomReplica();
      setReplica(response.data.replica);
    } catch (err) {
      setError('Ошибка при загрузке реплики. Проверьте, что сервер запущен.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      setAddedTexts([...addedTexts, inputValue.trim()]);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      
      if (!isFinished && addedTexts.length > 0) {
        // Если не закончено и есть добавленные тексты - нажимаем "Закончить"
        setIsFinished(true);
      } else if (isFinished && !loading) {
        // Если закончено и не идет загрузка - нажимаем "Новая реплика"
        loadRandomReplica();
      }
    }
  };

  const handleEditClick = () => {
    if (replica) {
      setEditText(replica.text);
      setEditTopics(replica.topics || '');
      
      // Парсим типы из JSON строки
      try {
        const types = JSON.parse(replica.types || '[]');
        setEditTypes(Array.isArray(types) ? types : []);
      } catch {
        setEditTypes([]);
      }
      
      setIsEditDrawerOpen(true);
    }
  };

  const handleSaveEdit = async () => {
    if (!replica) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/replicas/${replica.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: editText,
          topics: editTopics,
          types: editTypes,
        }),
      });

      if (response.ok) {
        // Обновляем локальное состояние
        setReplica({
          ...replica,
          text: editText,
          topics: editTopics,
          types: JSON.stringify(editTypes),
        });
        setIsEditDrawerOpen(false);
      } else {
        alert('Ошибка при сохранении изменений');
      }
    } catch (error) {
      console.error('Ошибка при сохранении:', error);
      alert('Ошибка при сохранении изменений');
    }
  };

  useEffect(() => {
    loadRandomReplica();
  }, []);

  const availableTypes = ['факт', 'мнение', 'чувства'];
  
  const toggleEditType = (type: string) => {
    setEditTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const getReplicaTypes = (replica: Replica | null): string[] => {
    if (!replica || !replica.types) return [];
    try {
      const types = JSON.parse(replica.types);
      return Array.isArray(types) ? types : [];
    } catch {
      return [];
    }
  };

  useEffect(() => {
    // Добавляем обработчик клавиш
    document.addEventListener('keydown', handleKeyDown);
    
    // Убираем обработчик при размонтировании
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFinished, addedTexts.length, loading]); // Зависимости для правильной работы

  return (
    <div className="random-replica">
      <div className="admin-link-container">
        <a href="/type-exercise" className="admin-link">
          Упражнение: Типы
        </a>
        <a href="/admin" className="admin-link">
          Админ панель
        </a>
      </div>
      
      <div className="replica-container">
        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Загрузка...</p>
          </div>
        )}
        
        {error && (
          <div className="error">
            <p>{error}</p>
          </div>
        )}
        
        {replica && !loading && (
          <div>
            <h2 className="replica-text">
              "{replica.text}"
            </h2>
            {getReplicaTypes(replica).length > 0 && (
              <div className="replica-types">
                {getReplicaTypes(replica).map(type => (
                  <span key={type} className="type-badge">
                    {type}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="buttons-container">
        <button 
          onClick={() => setIsDrawerOpen(true)} 
          disabled={!replica || loading}
          className="btn btn-hint"
        >
          Подсказка
        </button>
        
        <button 
          onClick={handleEditClick} 
          disabled={!replica || loading}
          className="btn btn-edit"
        >
          Изменить
        </button>
      </div>

      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyPress={handleInputKeyPress}
        placeholder="Введите текст и нажмите Enter"
        className="text-input"
      />

      {addedTexts.length > 0 && (
        <div className="added-texts">
          {addedTexts.map((text, index) => (
            <div key={index} className="added-text-item">
              {text}
            </div>
          ))}
          
          {!isFinished && (
            <div className="finish-button-container">
              <button 
                onClick={() => setIsFinished(true)}
                className="btn btn-finish"
              >
                Закончить
              </button>
            </div>
          )}
        </div>
      )}

      {isFinished && replica && replica.topics && (
        <div className="topics-section">
          <h3 className="topics-title">Возможные варианты тем</h3>
          <div className="topics-content">
            {replica.topics}
          </div>
        </div>
      )}

      {isFinished && (
        <div className="new-replica-container">
          <button 
            onClick={loadRandomReplica} 
            disabled={loading}
            className="btn btn-new-replica"
          >
            {loading ? 'Загрузка...' : 'Новая реплика'}
          </button>
        </div>
      )}

      {/* Дровер для подсказок */}
      {isDrawerOpen && (
        <div 
          className="drawer-overlay"
          onClick={() => setIsDrawerOpen(false)}
        >
          <div 
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <h3 className="drawer-title">Подсказки</h3>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="drawer-close"
              >
                ×
              </button>
            </div>
            
            <div className="drawer-content">
              {replica && replica.topics ? (
                <div className="drawer-topics">
                  {replica.topics}
                </div>
              ) : (
                <div className="drawer-empty">
                  Подсказки для этой реплики отсутствуют
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Дровер для редактирования */}
      {isEditDrawerOpen && (
        <div 
          className="drawer-overlay"
          onClick={() => setIsEditDrawerOpen(false)}
        >
          <div 
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <h3 className="drawer-title">Редактировать запись</h3>
              <button 
                onClick={() => setIsEditDrawerOpen(false)}
                className="drawer-close"
              >
                ×
              </button>
            </div>
            
            <div className="drawer-content">
              <div className="edit-form">
                <div className="form-group">
                  <label htmlFor="edit-text" className="form-label">Текст реплики:</label>
                  <textarea
                    id="edit-text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="form-textarea"
                    rows={4}
                    placeholder="Введите текст реплики..."
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="edit-topics" className="form-label">Topics:</label>
                  <textarea
                    id="edit-topics"
                    value={editTopics}
                    onChange={(e) => setEditTopics(e.target.value)}
                    className="form-textarea"
                    rows={6}
                    placeholder="Введите варианты topics..."
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Типы записи:</label>
                  <div className="types-checkboxes">
                    {availableTypes.map(type => (
                      <label key={type} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={editTypes.includes(type)}
                          onChange={() => toggleEditType(type)}
                          className="checkbox-input"
                        />
                        <span className="checkbox-text">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="form-actions">
                  <button 
                    onClick={handleSaveEdit}
                    className="btn btn-save"
                    disabled={!editText.trim()}
                  >
                    Сохранить
                  </button>
                  <button 
                    onClick={() => setIsEditDrawerOpen(false)}
                    className="btn btn-cancel"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RandomReplica;