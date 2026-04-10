const { useState, useMemo, useEffect } = React;

// 模擬 Lucide 圖標組件
const Icon = ({ name, size = 24, className = "" }) => {
  const iconRef = React.useRef(null);
  useEffect(() => {
    if (iconRef.current && window.lucide) {
      window.lucide.createIcons({
        icons: { [name]: window.lucide.icons[name] },
        nameAttr: 'data-lucide',
        attrs: {
          class: className,
          width: size,
          height: size,
        }
      });
    }
  }, [name, size, className]);
  return <i ref={iconRef} data-lucide={name}></i>;
};

function App() {
  const ADULT_WIDTH = 50;
  const CHILD_WIDTH = 40;

  const [areaWidth, setAreaWidth] = useState(300);
  const [rowCount, setRowCount] = useState(2);
  const [rows, setRows] = useState([
    { id: 1, posture: 'sit', adults: 2, children: 3 },
    { id: 2, posture: 'stand', adults: 5, children: 0 },
  ]);
  const [showInfo, setShowInfo] = useState(false);

  const handleRowCountChange = (count) => {
    setRowCount(count);
    setRows((prev) => {
      const newRows = [...prev];
      if (count > newRows.length) {
        for (let i = newRows.length + 1; i <= count; i++) {
          newRows.push({ id: i, posture: 'stand', adults: 0, children: 0 });
        }
      } else {
        newRows.length = count;
      }
      return newRows;
    });
  };

  const updateRow = (id, field, value) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          if ((field === 'adults' || field === 'children') && value < 0) return row;
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };

  const autoFill = (id, type) => {
    const row = rows.find(r => r.id === id);
    const otherType = type === 'adults' ? 'children' : 'adults';
    const otherTypeWidth = type === 'adults' ? CHILD_WIDTH : ADULT_WIDTH;
    const targetTypeWidth = type === 'adults' ? ADULT_WIDTH : CHILD_WIDTH;
    
    const usedByOther = row[otherType] * otherTypeWidth;
    const remainingWidth = areaWidth - usedByOther;
    
    if (remainingWidth > 0) {
      const maxCount = Math.floor(remainingWidth / targetTypeWidth);
      updateRow(id, type, maxCount);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto h-screen max-h-[900px] flex flex-col bg-gray-100 font-sans shadow-2xl overflow-hidden relative border border-gray-300 sm:rounded-3xl">
      <header className="bg-indigo-600 text-white p-4 shadow-md z-20 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Icon name="Camera" size={24} />
          <h1 className="font-bold text-lg">團體照排位估算</h1>
        </div>
        <button onClick={() => setShowInfo(!showInfo)} className="p-1 hover:bg-indigo-700 rounded-full">
          <Icon name="Info" size={20} />
        </button>
      </header>

      {showInfo && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-bold mb-3 border-b pb-2">設計參數說明</h2>
            <ul className="text-sm space-y-2 text-gray-700">
              <li><span className="font-bold text-blue-600">大人：</span>預估體重 60-80kg，身高 160-175cm。為了預留並肩空間，系統以 <b>50公分/人</b> 計算。</li>
              <li><span className="font-bold text-emerald-600">小孩：</span>預估體重 20-40kg，身高 110-140cm。系統以 <b>40公分/人</b> 計算。</li>
              <li>排數可設定 1 到 4 排，視覺會按實際寬度比例縮放。</li>
            </ul>
            <button onClick={() => setShowInfo(false)} className="mt-5 w-full bg-indigo-600 text-white py-2 rounded-lg font-medium">了解</button>
          </div>
        </div>
      )}

      <div className="relative h-72 bg-[#e8f0fe] p-2 flex flex-col justify-end items-center border-b-4 border-indigo-200 overflow-hidden shadow-inner">
        <div className="absolute inset-4 border-2 border-dashed border-indigo-300/50 pointer-events-none rounded-lg">
           <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-indigo-500"></div>
           <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-indigo-500"></div>
           <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-indigo-500"></div>
           <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-indigo-500"></div>
        </div>
        
        <div className="absolute top-2 left-0 right-0 text-center text-xs text-indigo-400 font-medium">
          模擬拍攝寬度: {areaWidth} cm
        </div>

        <div className="relative w-full h-full flex flex-col justify-end pb-4">
          {[...rows].reverse().map((row, index) => {
            const originalIndex = rows.length - 1 - index;
            const yOffset = originalIndex * 40; 
            const zIndex = rows.length - originalIndex;

            let people = [];
            for(let i=0; i<row.adults; i++) people.push({ type: 'adult' });
            for(let i=0; i<row.children; i++) people.push({ type: 'child' });

            return (
              <div key={row.id} className="absolute w-full flex justify-center items-end" style={{ bottom: `${yOffset}px`, zIndex: zIndex, gap: '2px' }}>
                {people.map((p, i) => {
                  const visualWidthPercent = ((p.type === 'adult' ? ADULT_WIDTH : CHILD_WIDTH) / areaWidth) * 100;
                  const isSit = row.posture === 'sit';
                  const heightClass = p.type === 'adult' ? (isSit ? 'h-12 sm:h-16' : 'h-24 sm:h-32') : (isSit ? 'h-8 sm:h-10' : 'h-16 sm:h-20');
                  const colorClass = p.type === 'adult' ? (isSit ? 'bg-blue-600 border-b-4 border-blue-800' : 'bg-blue-500') : (isSit ? 'bg-emerald-500 border-b-4 border-emerald-700' : 'bg-emerald-400');
                  const radiusClass = isSit ? 'rounded-t-lg' : 'rounded-t-full';

                  return (
                    <div key={i} className={`relative flex justify-center items-end transition-all duration-300 ease-in-out ${heightClass} ${colorClass} ${radiusClass} shadow-md border border-black/10`} style={{ width: `${visualWidthPercent}%`, maxWidth: p.type === 'adult' ? '50px' : '40px' }}>
                      <div className={`absolute -top-3 sm:-top-4 rounded-full ${p.type === 'adult' ? 'w-6 h-6 sm:w-8 sm:h-8 bg-blue-200' : 'w-4 h-4 sm:w-6 sm:h-6 bg-emerald-200'} shadow-sm`}></div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 bg-white overflow-y-auto pb-8">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <Icon name="Settings" size={18} className="text-indigo-600"/> 場地與排數設定
            </h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                <span>預期拍攝寬度 (公分)</span>
                <span className="text-indigo-600 font-bold">{areaWidth} cm</span>
              </label>
              <input type="range" min="150" max="800" step="10" value={areaWidth} onChange={(e) => setAreaWidth(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
              <div className="flex justify-between text-xs text-gray-400 mt-1"><span>150cm (約3人)</span><span>800cm (約16人)</span></div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">排列排數 (1-4排)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map(num => (
                  <button key={num} onClick={() => handleRowCountChange(num)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${rowCount === num ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}>{num} 排</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-2">
            <Icon name="Users" size={18} className="text-indigo-600"/> 各排詳細安排
          </h2>
          
          {rows.map((row, index) => {
            const usedWidth = (row.adults * ADULT_WIDTH) + (row.children * CHILD_WIDTH);
            const isExceeded = usedWidth > areaWidth;
            const progressPercent = Math.min((usedWidth / areaWidth) * 100, 100);
            
            return (
              <div key={row.id} className={`bg-white rounded-xl border p-4 shadow-sm transition-colors ${isExceeded ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-gray-800">第 {row.id} 排 <span className="text-xs text-gray-500 font-normal ml-1">({row.id === 1 ? '最前排' : '後排'})</span></h3>
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button onClick={() => updateRow(row.id, 'posture', 'sit')} className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${row.posture === 'sit' ? 'bg-white shadow text-indigo-700' : 'text-gray-500'}`}>坐姿</button>
                    <button onClick={() => updateRow(row.id, 'posture', 'stand')} className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${row.posture === 'stand' ? 'bg-white shadow text-indigo-700' : 'text-gray-500'}`}>站姿</button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div className="flex flex-col items-center bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                    <span className="text-xs text-blue-800 font-medium mb-2">大人 (50cm)</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => updateRow(row.id, 'adults', row.adults - 1)} className="p-1 rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200"><Icon name="UserMinus" size={16}/></button>
                      <span className="font-bold text-lg w-4 text-center">{row.adults}</span>
                      <button onClick={() => updateRow(row.id, 'adults', row.adults + 1)} className="p-1 rounded-full bg-blue-600 text-white hover:bg-blue-700"><Icon name="UserPlus" size={16}/></button>
                    </div>
                    <button onClick={() => autoFill(row.id, 'adults')} className="mt-2 text-[10px] text-blue-600 underline">一鍵填滿</button>
                  </div>

                  <div className="flex flex-col items-center bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
                    <span className="text-xs text-emerald-800 font-medium mb-2">小孩 (40cm)</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => updateRow(row.id, 'children', row.children - 1)} className="p-1 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-200"><Icon name="UserMinus" size={16}/></button>
                      <span className="font-bold text-lg w-4 text-center">{row.children}</span>
                      <button onClick={() => updateRow(row.id, 'children', row.children + 1)} className="p-1 rounded-full bg-emerald-500 text-white hover:bg-emerald-600"><Icon name="UserPlus" size={16}/></button>
                    </div>
                    <button onClick={() => autoFill(row.id, 'children')} className="mt-2 text-[10px] text-emerald-600 underline">一鍵填滿</button>
                  </div>
                </div>

                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={isExceeded ? 'text-red-600 font-bold' : 'text-gray-500'}>已使用空間: {usedWidth} cm</span>
                    <span className="text-gray-500">上限: {areaWidth} cm</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${isExceeded ? 'bg-red-500' : 'bg-indigo-500'}`} style={{ width: `${progressPercent}%` }}></div>
                  </div>
                  {isExceeded && <p className="text-red-500 text-xs mt-1 font-medium text-center">⚠️ 此排人數已超出鏡頭範圍，請減少人數或增加拍攝寬度！</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);