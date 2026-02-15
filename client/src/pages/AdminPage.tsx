import { useState, useEffect } from 'react';
import './AdminPage.css';

interface Replica {
  id: number;
  text: string;
  topics: string;
  types: string;
}

interface ReplicasResponse {
  status: string;
  data: {
    replicas: Replica[];
  };
}

const API_BASE_URL = 'http://localhost:5048/api';

const AdminPage = () => {
  const [replicas, setReplicas] = useState<Replica[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editingReplica, setEditingReplica] = useState<Replica | null>(null);
  const [editText, setEditText] = useState('');
  const [editTopics, setEditTopics] = useState('');
  const [editTypes, setEditTypes] = useState<string[]>([]);

  const fetchAllReplicas = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/replicas`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ReplicasResponse = await response.json();
      setReplicas(data.data.replicas);
    } catch (err) {
      setError('Ошибка при загрузке реплик. Проверьте, что сервер запущен.');
    } finally {
      setLoading(false);
    }
  };

  const getTypes = (replica: Replica): string[] => {
    if (!replica.types) return [];
    try {
      const types = JSON.parse(replica.types);
      return Array.isArray(types) ? types : [];
    } catch {
      return [];
    }
  };

  const availableTypes = ['факт', 'мнение', 'чувства'];

  const handleRowClick = (replica: Replica) => {
    setEditingReplica(replica);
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
  };

  const toggleEditType = (type: string) => {
    setEditTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleSaveEdit = async () => {
    if (!editingReplica) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/replicas/${editingReplica.id}`, {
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
        setReplicas(prev => prev.map(replica => 
          replica.id === editingReplica.id 
            ? {
                ...replica,
                text: editText,
                topics: editTopics,
                types: JSON.stringify(editTypes),
              }
            : replica
        ));
        setIsEditDrawerOpen(false);
        setEditingReplica(null);
      } else {
        alert('Ошибка при сохранении изменений');
      }
    } catch (error) {
      console.error('Ошибка при сохранении:', error);
      alert('Ошибка при сохранении изменений');
    }
  };

  const deleteReplica = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Предотвращаем открытие drawer при клике на кнопку удаления
    
    if (!confirm('Вы уверены, что хотите удалить эту реплику?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/replicas/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setReplicas(prev => prev.filter(replica => replica.id !== id));
      } else {
        alert('Ошибка при удалении реплики');
      }
    } catch (error) {
      console.error('Ошибка при удалении:', error);
      alert('Ошибка при удалении реплики');
    }
  };

  useEffect(() => {
    fetchAllReplicas();
  }, []);

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Админ панель - Реплики</h1>
        <div className="admin-actions">
          <button 
            onClick={fetchAllReplicas}
            disabled={loading}
            className="btn btn-refresh"
          >
            {loading ? 'Загрузка...' : 'Обновить'}
          </button>
          <a href="/" className="btn btn-back">
            Назад к приложению
          </a>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Загрузка реплик...</p>
        </div>
      )}

      {!loading && replicas.length === 0 && !error && (
        <div className="empty-state">
          <p>Реплики не найдены</p>
        </div>
      )}

      {!loading && replicas.length > 0 && (
        <div className="table-container">
          <table className="replicas-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Текст</th>
                <th>Topics</th>
                <th>Типы</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {replicas.map(replica => (
                <tr 
                  key={replica.id} 
                  onClick={() => handleRowClick(replica)}
                  className="clickable-row"
                >
                  <td className="id-cell">{replica.id}</td>
                  <td className="text-cell">
                    <div className="text-content">
                      {replica.text}
                    </div>
                  </td>
                  <td className="topics-cell">
                    <div className="topics-content">
                      {replica.topics || '-'}
                    </div>
                  </td>
                  <td className="types-cell">
                    <div className="types-list">
                      {getTypes(replica).length > 0 ? (
                        getTypes(replica).map(type => (
                          <span key={type} className="type-badge">
                            {type}
                          </span>
                        ))
                      ) : (
                        <span className="no-types">-</span>
                      )}
                    </div>
                  </td>
                  <td className="actions-cell">
                    <button
                      onClick={(e) => deleteReplica(e, replica.id)}
                      className="btn btn-delete"
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-footer">
        <p>Всего реплик: {replicas.length}</p>
      </div>

      {/* Дровер для редактирования */}
      {isEditDrawerOpen && editingReplica && (
        <div 
          className="drawer-overlay"
          onClick={() => setIsEditDrawerOpen(false)}
        >
          <div 
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <h3 className="drawer-title">
                Редактировать реплику #{editingReplica.id}
              </h3>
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

export default AdminPage;