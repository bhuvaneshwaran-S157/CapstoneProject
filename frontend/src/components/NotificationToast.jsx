import React, { useEffect, useState } from 'react';
import { X, CheckCircle, Info, AlertTriangle } from 'lucide-react';

function NotificationToast({ message, type = 'Info', onClose }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (type) {
      case 'Success':
        return <CheckCircle size={20} className="text-green-500" />;
      case 'Warning':
        return <AlertTriangle size={20} className="text-yellow-500" />;
      default:
        return <Info size={20} className="text-blue-500" />;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'Success':
        return 'bg-green-50 border-green-200';
      case 'Warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed top-4 right-4 max-w-md p-4 rounded-lg shadow-lg border-2 ${getColor()} transition-all duration-300 z-50`}
    >
      <div className="flex items-start gap-3">
        {getIcon()}
        <p className="flex-1 text-gray-800">{message}</p>
        <button onClick={() => setVisible(false)} className="text-gray-500 hover:text-gray-700">
          <X size={20} />
        </button>
      </div>
    </div>
  );
}

export default NotificationToast;
