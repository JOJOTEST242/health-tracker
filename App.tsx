
import React, { useState, useMemo } from 'react';
import { Scale, Thermometer, Calculator, CheckCircle2, Droplets, User, RotateCcw, Wand2 } from 'lucide-react';
import { Input } from './components/ui/Input';
import { Button } from './components/ui/Button';
import { ResultModal } from './components/ResultModal';
import { HealthData } from './types';

function App() {
  // State
  const [rawWeight, setRawWeight] = useState<string>('');
  
  // Auto Check Master State
  const [isAutoCheck, setIsAutoCheck] = useState<boolean>(true);

  // Clothing Deduction State
  const [isDeductionEnabled, setIsDeductionEnabled] = useState<boolean>(true);
  const [deductionValue, setDeductionValue] = useState<string>('0.3');
  
  // Dry Weight State
  const [dryWeight, setDryWeight] = useState<string>('75');
  
  // Temperature State
  const [temperature, setTemperature] = useState<string>('');
  
  // Extra Wash State (Default true now to match Auto Check default)
  const [isExtraWashEnabled, setIsExtraWashEnabled] = useState<boolean>(true);
  const [extraWashValue, setExtraWashValue] = useState<string>('0.7');
  
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Computed Values
  const calculations = useMemo(() => {
    const weight = parseFloat(rawWeight);
    const dry = parseFloat(dryWeight);
    
    // Determine extra wash value
    const extra = isExtraWashEnabled ? (parseFloat(extraWashValue) || 0) : 0;
    
    if (isNaN(weight)) {
      return { netWeight: null, weightGain: null, totalWash: null };
    }

    // Step 1: Calculate Net Weight (Raw - Deduction)
    let net = weight;
    if (isDeductionEnabled) {
      const deduction = parseFloat(deductionValue);
      if (!isNaN(deduction)) {
        net = weight - deduction;
      }
    }
    // Round to 2 decimals
    net = Math.round(net * 100) / 100;

    // Step 2: Calculate Weight Gain (Net - Dry Weight)
    let gain = null;
    let total = null;

    if (!isNaN(dry)) {
      gain = net - dry;
      gain = Math.round(gain * 100) / 100;

      // Step 3: Calculate Total Wash (Gain + Extra)
      total = gain + extra;
      total = Math.round(total * 100) / 100;
    }

    return {
      netWeight: net,
      weightGain: gain,
      totalWash: total
    };
  }, [rawWeight, isDeductionEnabled, deductionValue, dryWeight, isExtraWashEnabled, extraWashValue]);

  // Handlers
  const handleAutoCheckChange = (checked: boolean) => {
    setIsAutoCheck(checked);
    setIsDeductionEnabled(checked);
    setIsExtraWashEnabled(checked);
  };

  const handleDeductionChange = (checked: boolean) => {
    setIsDeductionEnabled(checked);
    if (!checked) {
      setIsAutoCheck(false);
    } else if (isExtraWashEnabled) {
      setIsAutoCheck(true);
    }
  };

  const handleExtraWashChange = (checked: boolean) => {
    setIsExtraWashEnabled(checked);
    if (!checked) {
      setIsAutoCheck(false);
    } else if (isDeductionEnabled) {
      setIsAutoCheck(true);
    }
  };

  const handleComplete = () => {
    if (!rawWeight && !temperature) {
      alert("請至少輸入體重或體溫！");
      return;
    }

    // 如果輸入了體重但沒輸入體溫，則隨機產生 36.0 ~ 36.5 之間的體溫
    if (rawWeight && !temperature) {
      const randomTemp = (Math.random() * (36.5 - 36.0) + 36.0).toFixed(1);
      setTemperature(randomTemp);
    }

    setIsModalOpen(true);
  };

  const handleClear = () => {
    setRawWeight('');
    setTemperature('');
    setIsAutoCheck(true);
    setIsDeductionEnabled(true);
    setIsExtraWashEnabled(true);
    setDeductionValue('0.3');
    setExtraWashValue('0.7');
  };

  const currentData: HealthData = {
    rawWeight,
    isDeductionEnabled,
    deductionValue,
    dryWeight,
    temperature,
    extraWash: isExtraWashEnabled ? extraWashValue : '0',
    ...calculations
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-8 px-4 sm:px-6">
      <main className="w-full max-w-md space-y-6 pb-8">
        
        {/* Header */}
        <header className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-2">
            <Scale size={24} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            每日健康記錄
          </h1>
          <p className="text-gray-500">
            體重脫水計算小工具
          </p>
        </header>

        {/* Global Auto Check Toggle */}
        <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-2xl p-4 border border-emerald-100/50 shadow-sm">
          <label className="flex items-center gap-3 cursor-pointer group select-none">
            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 shadow-sm ${isAutoCheck ? 'bg-emerald-500 border-emerald-500 scale-105' : 'bg-white border-gray-300 group-hover:border-emerald-300'}`}>
              {isAutoCheck && <Wand2 size={14} className="text-white" />}
            </div>
            <input 
              type="checkbox" 
              className="hidden"
              checked={isAutoCheck}
              onChange={(e) => handleAutoCheckChange(e.target.checked)}
            />
            <div className="flex-1">
              <span className={`block font-bold text-lg ${isAutoCheck ? 'text-emerald-700' : 'text-gray-600'}`}>
                一鍵自動勾選
              </span>
              <span className="text-xs text-gray-500 block mt-0.5">
                自動啟用「扣除衣物」與「額外脫水」
              </span>
            </div>
          </label>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-3xl p-1 space-y-6">
          
          {/* Section 1: Core Inputs */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-6 w-1 bg-emerald-500 rounded-full"></div>
              <h2 className="text-lg font-bold text-gray-800">數據輸入</h2>
            </div>
            
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm space-y-5">
              {/* Dry Weight Setting */}
              <Input
                label="醫生規定乾體重"
                type="number"
                inputMode="decimal"
                value={dryWeight}
                onChange={(e) => setDryWeight(e.target.value)}
                icon={<User size={20} />}
                suffix="kg"
                className="bg-emerald-50/50 border-emerald-100 focus:ring-emerald-500/20"
              />

              <div className="h-px bg-gray-200 my-2"></div>

              {/* Weight Input */}
              <Input
                label="今日測量體重"
                type="number"
                inputMode="decimal"
                placeholder="例如: 77.0"
                value={rawWeight}
                onChange={(e) => setRawWeight(e.target.value)}
                icon={<Scale size={20} />}
                suffix="kg"
                autoFocus
              />

              {/* Temperature Input (Moved here) */}
              <Input
                label="今日測量體溫"
                type="number"
                inputMode="decimal"
                placeholder="例如: 36.5"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                icon={<Thermometer size={20} />}
                suffix="°C"
              />

              {/* Deduction Logic */}
              <div className="flex flex-col gap-3 pt-2">
                <label className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-emerald-300 transition-colors group select-none">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isDeductionEnabled ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-gray-300'}`}>
                    {isDeductionEnabled && <CheckCircle2 size={14} className="text-white" />}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={isDeductionEnabled}
                    onChange={(e) => handleDeductionChange(e.target.checked)}
                  />
                  <span className="flex-1 text-gray-700 font-medium">扣除衣物重 (預設 -0.3)</span>
                </label>

                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isDeductionEnabled ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="pl-2 border-l-2 border-gray-200 ml-4 py-1">
                    <Input
                      label="扣除數值 (可手動修改)"
                      type="number"
                      inputMode="decimal"
                      value={deductionValue}
                      onChange={(e) => setDeductionValue(e.target.value)}
                      icon={<Calculator size={18} />}
                      suffix="kg"
                      className="bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Live Preview of Gain */}
              {calculations.weightGain !== null && (
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="text-sm text-gray-500">目前增重 (相較乾體重)</span>
                  <span className={`text-xl font-bold ${calculations.weightGain > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {calculations.weightGain > 0 ? '+' : ''}{calculations.weightGain} <span className="text-sm font-normal text-gray-400">kg</span>
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Section 2: Extra Wash */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-6 w-1 bg-blue-500 rounded-full"></div>
              <h2 className="text-lg font-bold text-gray-800">脫水設定</h2>
            </div>
            
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm space-y-4">
               {/* Extra Wash Checkbox Toggle */}
               <div className="flex flex-col gap-3">
                <label className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-blue-300 transition-colors group select-none">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isExtraWashEnabled ? 'bg-blue-500 border-blue-500' : 'bg-white border-gray-300'}`}>
                    {isExtraWashEnabled && <CheckCircle2 size={14} className="text-white" />}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={isExtraWashEnabled}
                    onChange={(e) => handleExtraWashChange(e.target.checked)}
                  />
                  <span className="flex-1 text-gray-700 font-medium">增加額外脫水 (預設 +0.7)</span>
                </label>

                {/* Conditional Extra Wash Input */}
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExtraWashEnabled ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="pl-2 border-l-2 border-gray-200 ml-4 py-1">
                    <Input
                      label="加洗數值 (可手動修改)"
                      type="number"
                      inputMode="decimal"
                      value={extraWashValue}
                      onChange={(e) => setExtraWashValue(e.target.value)}
                      icon={<Droplets size={20} />}
                      suffix="kg"
                      className="bg-white"
                    />
                  </div>
                </div>
              </div>
              
              {/* Total Prediction */}
              {calculations.totalWash !== null && (
                <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100 flex justify-between items-center">
                  <span className="text-blue-800 font-medium">預計總脫水量</span>
                  <span className="text-2xl font-bold text-blue-700">
                    {calculations.totalWash} <span className="text-sm font-normal text-blue-400">kg</span>
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Actions */}
          <div className="pt-6 flex gap-3">
            <Button 
              type="button"
              variant="secondary" 
              onClick={handleClear} 
              className="flex-1 border-gray-300 text-gray-600"
              title="清空所有輸入"
            >
              <RotateCcw size={18} className="mr-2 inline-block" />
              清空
            </Button>
            <Button 
              type="button"
              onClick={handleComplete} 
              className="flex-[2] text-lg shadow-lg shadow-emerald-200 py-4"
            >
              完成記錄
            </Button>
          </div>

        </div>
      </main>

      {/* Result Modal */}
      <ResultModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        data={currentData} 
      />
    </div>
  );
}

export default App;
