import { useState, useEffect } from 'react';
import './TypeExercisePage.css';

interface Replica {
  id: number;
  text: string;
  topics: string;
  types: string;
}

interface ReplicaResponse {
  status: string;
  data: {
    replica: Replica;
  };
}

const API_BASE_URL = 'http://localhost:5048/api';

const TypeExercisePage = () => {
  const [replica, setReplica] = useState<Replica | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const availableTypes = ['факт', 'мнение', 'чувства'];

  const fetchRandomReplica = async (): Promise<ReplicaResponse> => {
    const url = `${API_BASE_URL}/replicas/random`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  };

  const loadRandomReplica = async () => {
    setLoading(true);
    setError(null);
    setSelectedTypes([]);
    setIsFinished(false);
    
    try {
      const response = await fetchRandomReplica();
      setReplica(response.data.replica);
    } catch (err) {
      setError('Ошибка при загрузке реплики. Проверьте, что сервер запущен.');
    } finally {
      setLoading(false);
    }
  };

  const toggleType = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const getCorrectTypes = (replica: Replica | null): string[] => {
    if (!replica || !replica.types) return [];
    try {
      const types = JSON.parse(replica.types);
      return Array.isArray(types) ? types : [];
    } catch {
      return [];
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      
      if (!isFinished && selectedTypes.length > 0) {
        setIsFinished(true);
      } else if (isFinished && !loading) {
        loadRandomReplica();
      }
    }
  };

  useEffect(() => {
    loadRandomReplica();
  }, []);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFinished, selectedTypes.length, loading]);

  return (
    <div className="type-exercise-page">
      <div className="exercise-header">
        <h1>Упражнение: Определение типов</h1>
        <div className="navigation-links">
          <a href="/" className="nav-link">
            Упражнение: Topics
          </a>
          <a href="/admin" className="nav-link">
            Админ панель
          </a>
        </div>
      </div>

      <div className="exercise-container">
        <div className="replica-display">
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
            <div className="replica-text-container">
              <h2 className="replica-text">
                "{replica.text}"
              </h2>
            </div>
          )}
        </div>

        {replica && !loading && !isFinished && (
          <div className="types-selection">
            <h3 className="selection-title">Выберите тип(ы) этой реплики:</h3>
            <div className="types-checkboxes">
              {availableTypes.map(type => (
                <label key={type} className="type-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type)}
                    onChange={() => toggleType(type)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-text">{type}</span>
                </label>
              ))}
            </div>
            
            {selectedTypes.length > 0 && (
              <div className="finish-section">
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

        {isFinished && replica && (
          <div className="results-section">
            <div className="user-selection">
              <h3>Ваш выбор:</h3>
              <div className="selected-types">
                {selectedTypes.map(type => (
                  <span key={type} className="type-badge user-type">
                    {type}
                  </span>
                ))}
              </div>
            </div>

            <div className="correct-answer">
              <h3>Правильный ответ:</h3>
              <div className="correct-types">
                {getCorrectTypes(replica).length > 0 ? (
                  getCorrectTypes(replica).map(type => (
                    <span 
                      key={type} 
                      className={`type-badge correct-type ${
                        selectedTypes.includes(type) ? 'match' : 'missed'
                      }`}
                    >
                      {type}
                    </span>
                  ))
                ) : (
                  <span className="no-types">Типы не указаны</span>
                )}
              </div>
            </div>

            <div className="next-exercise">
              <button 
                onClick={loadRandomReplica} 
                disabled={loading}
                className="btn btn-next"
              >
                {loading ? 'Загрузка...' : 'Следующая реплика'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TypeExercisePage;