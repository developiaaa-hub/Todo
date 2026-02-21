import React, { useState } from 'react';
import { Plus, Trash2, Edit2, CheckCircle, RotateCcw, Star, Download, Send, Search, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import "./App.css";

export const App = () => {
  const [todos, setTodos] = useState([]);
  const [deletedTodos, setDeletedTodos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTodo, setCurrentTodo] = useState({ title: '', description: '' });
  const [editingId, setEditingId] = useState(null);


  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    starred: todos.filter(t => t.starred).length
  };


  const filteredTodos = todos.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const starredTodos = filteredTodos.filter(t => t.starred);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setTodos(todos.map(t => t.id === editingId ? { ...t, ...currentTodo } : t));
    } else {
      const newTodo = {
        id: Date.now(),
        ...currentTodo,
        createdAt: new Date().toLocaleString(),
        completedAt: null,
        completed: false,
        starred: false
      };
      setTodos([...todos, newTodo]);
    }
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentTodo({ title: '', description: '' });
    setEditingId(null);
  };

  const deleteTodo = (id) => {
    Swal.fire({
      title: 'Əminsiniz?',
      text: "Bu tapşırıq zibil qutusuna atılacaq!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Bəli, sil!',
      cancelButtonText: 'Xeyr'
    }).then((result) => {
      if (result.isConfirmed) {
        const todoToDelete = todos.find(t => t.id === id);
        setDeletedTodos([...deletedTodos, todoToDelete]);
        setTodos(todos.filter(t => t.id !== id));
      }
    });
  };

  const toggleComplete = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toLocaleString() : null } : t));
  };

  const toggleStar = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, starred: !t.starred } : t));
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(todos);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Todolar");
    XLSX.writeFile(workbook, "Todo_Siyahisi.xlsx");
  };

  const sendEmail = () => {
    window.location.href = `mailto:aghayevali@outlook.com?subject=Todo List&body=${encodeURIComponent(JSON.stringify(todos, null, 2))}`;
  };

  // Todo Kart Komponenti 
  const TodoCard = ({ todo }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: -500 }}
      className={`p-4 border rounded-xl flex items-center justify-between shadow-sm mb-3 ${todo.completed ? 'bg-gray-50' : 'bg-white'}`}
    >
      <div className="flex items-center gap-4">
        <button onClick={() => toggleComplete(todo.id)}>
          <CheckCircle className={todo.completed ? "text-green-500" : "text-gray-300"} size={26} />
        </button>
        <div>
          <h3 className={`font-bold text-black ${todo.completed ? 'line-through text-gray-400' : ''}`}>{todo.title}</h3>
          <p className="text-sm text-gray-600">{todo.description}</p>
          <p className="text-[10px] text-gray-400">📅 {todo.createdAt}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => toggleStar(todo.id)}>
          <Star size={20} fill={todo.starred ? "#fbbf24" : "none"} color={todo.starred ? "#fbbf24" : "#9ca3af"} />
        </button>
        <button onClick={() => { setEditingId(todo.id); setCurrentTodo({title: todo.title, description: todo.description}); setIsModalOpen(true); }} className="text-blue-500"><Edit2 size={18} /></button>
        <button onClick={() => deleteTodo(todo.id)} className="text-red-500"><Trash2 size={18} /></button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
{/* Ust hisse */}
      <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl shadow border-b-4 border-blue-500 text-center">
          <p className="text-xs font-bold text-gray-400">ÜMUMİ</p>
          <p className="text-xl font-bold text-black">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border-b-4 border-green-500 text-center">
          <p className="text-xs font-bold text-gray-400">BİTDİ</p>
          <p className="text-xl font-bold text-green-600">{stats.completed}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border-b-4 border-yellow-500 text-center">
          <p className="text-xs font-bold text-gray-400">GÖZLƏYƏN</p>
          <p className="text-xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border-b-4 border-orange-500 text-center">
          <p className="text-xs font-bold text-gray-400">ULDUZLU</p>
          <p className="text-xl font-bold text-orange-500">{stats.starred}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-6">
        {/* Düymələr */}
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            <input type="text" placeholder="Tapşırıq axtar..." className="pl-10 pr-4 py-2 w-full border rounded-lg text-black outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"><Plus size={20} /> Yeni</button>
          <button onClick={exportToExcel} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition"><Download size={20} /> Excel</button>
          <button onClick={sendEmail} className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-purple-700 transition"><Send size={20} /> Mail</button>
        </div>

        {/*  ULDUZLANMIŞ TODOLAR  */}
        {starredTodos.length > 0 && (
          <div className="mb-10">
            <h2 className="text-orange-500 font-bold mb-4 flex items-center gap-2 border-b pb-2">
              <Star size={20} fill="#fbbf24" /> Favoriler
            </h2>
            <AnimatePresence>
              {starredTodos.map(todo => <TodoCard key={todo.id} todo={todo} />)}
            </AnimatePresence>
          </div>
        )}

        {/* BÜTÜN TODOLAR */}
        <div>
          <h2 className="text-gray-500 font-bold mb-4 border-b pb-2">Bütün Tapşırıqlar</h2>
          <AnimatePresence>
            {filteredTodos.length > 0 ? (
              filteredTodos.map(todo => <TodoCard key={todo.id} todo={todo} />)
            ) : (
              <p className="text-center text-gray-400 py-10">tapşırıq yoxdu</p>
            )}
          </AnimatePresence>
        </div>

        {/* Zibil Qutusu */}
        {deletedTodos.length > 0 && (
          <div className="mt-10 pt-6 border-t border-dashed">
            <button onClick={() => setDeletedTodos([])} className="float-right text-xs text-red-400 hover:underline">Təmizlə</button>
            <h3 className="text-gray-400 font-bold mb-4 flex items-center gap-2"><RotateCcw size={16} /> Silinmişlər</h3>
            {deletedTodos.map(todo => (
              <div key={todo.id} className="flex justify-between items-center opacity-50 p-2 text-sm border-b text-black">
                <span>{todo.title}</span>
                <button onClick={() => { setTodos([...todos, todo]); setDeletedTodos(deletedTodos.filter(t => t.id !== todo.id)); }} className="text-blue-500 text-xs">Geri qaytar</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-black">{editingId ? 'Düzəliş et' : 'Yeni Tapşırıq'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required className="w-full border p-3 rounded-lg text-black outline-none focus:border-blue-500" placeholder="Başlıq" value={currentTodo.title} onChange={(e) => setCurrentTodo({...currentTodo, title: e.target.value})} />
              <textarea className="w-full border p-3 rounded-lg text-black outline-none focus:border-blue-500" placeholder="Açıqlama" rows="3" value={currentTodo.description} onChange={(e) => setCurrentTodo({...currentTodo, description: e.target.value})} />
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg">Ləğv et</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200">Yadda saxla</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};