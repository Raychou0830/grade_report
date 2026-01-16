/* grade-script.js - 成績報表邏輯 */
document.addEventListener("DOMContentLoaded", function() {
     // 確保 Chart.js 載入後再執行
     if (typeof Chart === 'undefined') {
         setTimeout(initApp, 1000);
     } else {
         initApp();
     }
});

function initApp() {
    Chart.register(window['chartjs-plugin-annotation']);
}

// 產生隨機範例資料功能
window.generateRandomDemoData = function() {
    document.getElementById('courseName').value = "114學年度 範例物理課";
    const surnames = "陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴周";
    const names1 = "家志雅怡宗承詩心佳宇彥婷冠";
    const names2 = "豪明婷君翰恩涵怡玲宏文芬宇";
    let demoData = "";
    for (let i = 0; i < 15; i++) {
        const surname = surnames[Math.floor(Math.random() * surnames.length)];
        const name = names1[Math.floor(Math.random() * names1.length)] + names2[Math.floor(Math.random() * names2.length)];
        const midRaw = Math.floor(Math.random() * 60) + 40;
        const finalRaw = Math.floor(Math.random() * 70) + 40; 
        const midT = (midRaw - 70) / 15 * 10 + 50 + (Math.random() * 2 - 1); 
        const finalT = (finalRaw - 75) / 15 * 10 + 50 + (Math.random() * 2 - 1);
        const avgT = (midT + finalT) / 2;
        const row = [surname + name, midRaw, midT.toFixed(2), finalRaw, finalT.toFixed(2), avgT.toFixed(2)].join('\t');
        demoData += row + "\n";
    }
    document.getElementById('inputData').value = demoData.trim();
}

function calculateStats(numbers) {
    const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
    const variance = numbers.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / numbers.length;
    return { mean: mean.toFixed(1), stdDev: Math.sqrt(variance).toFixed(1) };
}

function generateNormalDistribution(mean, stdDev) {
    let data = [];
    for (let x = 20; x <= 80; x += 1) {
        let y = (1 / (stdDev * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mean) / stdDev, 2));
        data.push({ x: x, y: y });
    }
    return data;
}

// 生成報表主功能
window.generateReports = function() {
    const rawInput = document.getElementById('inputData').value.trim();
    const courseName = document.getElementById('courseName').value.trim() || '課程成績報告';
    const midFull = document.getElementById('midtermFull').value;
    const finalFull = document.getElementById('finalFull').value;
    const container = document.getElementById('reportContainer');
    container.innerHTML = ''; 

    if (!rawInput) { alert("請輸入資料！"); return; }

    const lines = rawInput.split('\n');
    const students = lines.map(line => {
        const parts = line.split(/[\t,]+/).map(s => s.trim());
        if(parts.length < 6) return null;
        return {
            name: parts[0],
            midRaw: parseFloat(parts[1]),
            midT: parseFloat(parts[2]),
            finalRaw: parseFloat(parts[3]),
            finalT: parseFloat(parts[4]),
            avgT: parseFloat(parts[5])
        };
    }).filter(s => s !== null);

    if (students.length === 0) return;

    const midRaws = students.map(s => s.midRaw);
    const finalRaws = students.map(s => s.finalRaw);
    const midStats = calculateStats(midRaws);
    const finalStats = calculateStats(finalRaws);

    students.forEach((student, index) => {
        const card = document.createElement('div');
        // 設定強制分頁樣式
        card.style.pageBreakInside = "avoid";
        card.style.breakInside = "avoid";
        card.style.pageBreakAfter = "always";
        card.className = "bg-white p-8 rounded-xl shadow-lg border border-gray-200 flex flex-col gap-6 relative overflow-hidden mb-8";
        
        const bgText = `<div class="absolute -top-4 -right-4 text-9xl font-bold text-gray-50 opacity-5 pointer-events-none select-none">SCORE</div>`;
        const canvasId = `chart-${index}`;

        card.innerHTML = `
            ${bgText}
            <div>
                <div class="inline-block bg-blue-100 text-blue-800 text-sm font-bold px-3 py-1 rounded-full mb-2">${courseName}</div>
                <div class="border-b-2 border-gray-800 pb-2 mb-2 flex justify-between items-end">
                    <h2 class="text-4xl font-bold text-gray-900" style="margin:0;">${student.name}</h2>
                    <div class="text-right">
                        <span class="text-sm text-gray-500 font-medium">學期平均 T 分數</span>
                        <div class="text-3xl font-bold text-blue-600 leading-none">${student.avgT}</div>
                    </div>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-8 relative z-10">
                <div class="bg-white p-4 rounded-lg border-l-4 border-yellow-400 shadow-sm">
                    <h3 class="text-lg font-bold text-gray-700 mb-3 flex items-center" style="margin-top:0;"><span class="w-2 h-2 bg-yellow-400 rounded-full mr-2"></span>期中考</h3>
                    <div class="space-y-2">
                        <div class="flex justify-between items-baseline"><span class="text-gray-500 text-sm">原始分數</span><span class="font-bold text-2xl text-gray-800">${student.midRaw}<span class="text-sm text-gray-400 font-normal">/${midFull}</span></span></div>
                        <div class="grid grid-cols-2 gap-2 text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded"><div>班平均: <span class="font-mono text-gray-700">${midStats.mean}</span></div><div>標準差: <span class="font-mono text-gray-700">${midStats.stdDev}</span></div></div>
                        <div class="flex justify-between text-sm pt-2 mt-1 border-t border-gray-100"><span class="text-gray-500">T 分數</span><span class="font-bold text-yellow-600">${student.midT}</span></div>
                    </div>
                </div>
                <div class="bg-white p-4 rounded-lg border-l-4 border-green-500 shadow-sm">
                    <h3 class="text-lg font-bold text-gray-700 mb-3 flex items-center" style="margin-top:0;"><span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>期末考</h3>
                    <div class="space-y-2">
                        <div class="flex justify-between items-baseline"><span class="text-gray-500 text-sm">原始分數</span><span class="font-bold text-2xl text-gray-800">${student.finalRaw}<span class="text-sm text-gray-400 font-normal">/${finalFull}</span></span></div>
                        <div class="grid grid-cols-2 gap-2 text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded"><div>班平均: <span class="font-mono text-gray-700">${finalStats.mean}</span></div><div>標準差: <span class="font-mono text-gray-700">${finalStats.stdDev}</span></div></div>
                        <div class="flex justify-between text-sm pt-2 mt-1 border-t border-gray-100"><span class="text-gray-500">T 分數</span><span class="font-bold text-green-600">${student.finalT}</span></div>
                    </div>
                </div>
            </div>
            <div class="mt-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div class="flex justify-between items-center mb-2"><h3 class="text-md font-bold text-gray-700" style="margin:0;">總成績常態分佈位置</h3><span class="text-xs text-gray-400 bg-white px-2 py-1 rounded border">Mean=50, SD=10</span></div>
                <div class="relative h-56 w-full"><canvas id="${canvasId}"></canvas></div>
            </div>
        `;
        container.appendChild(card);
        drawChart(canvasId, student.avgT);
    });
}

function drawChart(canvasId, studentScore) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    const dataPoints = generateNormalDistribution(50, 10);
    let lineColor = 'rgb(59, 130, 246)'; 
    if(studentScore >= 60) lineColor = 'rgb(22, 163, 74)';
    else if(studentScore < 40) lineColor = 'rgb(220, 38, 38)';
    new Chart(ctx, {
        type: 'line',
        data: { datasets: [{ label: '常態分佈', data: dataPoints, borderColor: 'rgba(156, 163, 175, 0.5)', backgroundColor: 'rgba(229, 231, 235, 0.4)', borderWidth: 2, pointRadius: 0, fill: true, tension: 0.4 }] },
        options: {
            responsive: true, maintainAspectRatio: false, layout: { padding: { top: 20, right: 20, left: 20, bottom: 0 } },
            plugins: { legend: { display: false }, tooltip: { enabled: false }, annotation: { annotations: { line1: { type: 'line', scaleID: 'x', value: studentScore, borderColor: lineColor, borderWidth: 3, label: { display: true, content: (ctx) => [`您的位置`, studentScore.toFixed(2)], position: 'start', backgroundColor: lineColor, color: 'white', font: { size: 12, weight: 'bold' }, yAdjust: -15, padding: 6, borderRadius: 4 } } } } },
            scales: { x: { type: 'linear', min: 20, max: 80, grid: { display: false }, ticks: { display: true, stepSize: 10 } }, y: { display: false, min: 0 } }
        }
    });
}
