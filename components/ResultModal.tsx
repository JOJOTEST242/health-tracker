import React from 'react';
import { X, Copy, ArrowRight, Equal } from 'lucide-react';
import { Button } from './ui/Button';
import { HealthData } from '../types';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: HealthData;
}

export const ResultModal: React.FC<ResultModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen) return null;

  const currentDate = new Date().toLocaleDateString('zh-TW', {
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  });

  const currentTime = new Date().toLocaleTimeString('zh-TW', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const copyToClipboard = () => {
    let text = `📅 ${currentDate} 健康記錄\n`;
    text += `------------------\n`;
    
    // Detailed calculation for clipboard
    if (data.netWeight !== null) {
      text += `⚖️ 原始體重: ${data.rawWeight} kg\n`;
      if (data.isDeductionEnabled) {
        text += `🔻 扣除衣物: -${data.deductionValue} kg\n`;
        text += `✔️ 淨重: ${data.netWeight} kg\n`;
      }
      text += `🎯 乾體重: ${data.dryWeight} kg\n`;
      text += `📈 增重: ${data.weightGain} kg\n`;
    }

    const extra = parseFloat(data.extraWash);
    if (extra > 0) {
      text += `💧 多洗: +${data.extraWash} kg\n`;
    }

    if (data.totalWash !== null) {
       text += `✅ 總脫水量: ${data.totalWash} kg\n`;
    }

    if (data.temperature) {
      text += `------------------\n`;
      text += `🌡️ 體溫: ${data.temperature}°C`;
    }

    navigator.clipboard.writeText(text);
    alert('數據已複製到剪貼簿！');
  };

  const extraWashNum = parseFloat(data.extraWash) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-[fadeIn_0.3s_ease-out] flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-emerald-500 p-6 text-white text-center relative shrink-0">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
          <h2 className="text-2xl font-bold mb-1">記錄完成</h2>
          <p className="text-emerald-100 text-sm">{currentDate} {currentTime}</p>
        </div>

        {/* Body - Scrollable */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* Main Result */}
          {data.totalWash !== null && (
            <div className="text-center p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <span className="text-blue-600 font-medium block mb-1">總脫水量</span>
              <span className="text-5xl font-bold text-blue-700 tracking-tight">
                {data.totalWash}
              </span>
              <span className="text-lg text-blue-400 ml-2">kg</span>
            </div>
          )}

          {/* Calculation Steps */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">計算過程</h3>
            
            <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm">
              {/* Step 1: Net Weight */}
              <div className="flex items-center justify-between text-gray-600">
                <div className="flex items-center gap-2">
                   <span>測量 {data.rawWeight}</span>
                   {data.isDeductionEnabled && <span>- 衣物 {data.deductionValue}</span>}
                </div>
                <div className="flex items-center gap-2 font-medium">
                   <Equal size={14} className="text-gray-400" />
                   <span>{data.netWeight}</span>
                </div>
              </div>

              {/* Step 2: Weight Gain */}
              <div className="flex items-center justify-between text-gray-600">
                <div className="flex items-center gap-2">
                   <span>淨重 {data.netWeight}</span>
                   <span>- 乾體重 {data.dryWeight}</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                   <Equal size={14} className="text-gray-400" />
                   <span className={Number(data.weightGain) > 0 ? "text-red-500" : "text-emerald-500"}>
                     {data.weightGain} (增重)
                   </span>
                </div>
              </div>

              {/* Step 3: Final Total */}
              <div className="flex items-center justify-between text-gray-800 font-bold border-t border-gray-200 pt-2 mt-1">
                <div className="flex items-center gap-2">
                   <span>增重 {data.weightGain}</span>
                   <span>+ 加洗 {extraWashNum}</span>
                </div>
                <div className="flex items-center gap-2 text-blue-600">
                   <Equal size={14} />
                   <span>{data.totalWash}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Temperature Display */}
          <div className="flex justify-between items-center border-t border-gray-100 pt-4">
            <span className="text-gray-500 font-medium">體溫</span>
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-800">
                {data.temperature || '--'}
              </span>
              <span className="text-sm text-gray-400 ml-1">°C</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" fullWidth onClick={copyToClipboard} className="flex items-center justify-center gap-2">
              <Copy size={18} />
              複製
            </Button>
            <Button fullWidth onClick={onClose}>
              關閉
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};