// 水草陣列
let grasses = [];
// 水泡陣列
let bubbles = [];
// 指定的顏色調色盤
const palette = ['#ffbe0b', '#fb5607', '#ff006e', '#8338ec', '#3a86ff'];

function setup() {
    // 全螢幕畫布
    createCanvas(windowWidth, windowHeight);
    
    // 產生 50 根水草
    for (let i = 0; i < 50; i++) {
        // 均衡產生在視窗的寬度內：利用 map 將 index 對應到 x 座標
        // 加上 random(-20, 20) 讓它不要排得太整齊，稍微自然一點
        let x = map(i, 0, 50, -50, width + 50) + random(-20, 20);
        
        // 水草高度不能超過視窗高度的 2/3
        // 這裡設定在 1/3 到 2/3 之間變化
        let h = random(height * 0.3, height * 0.66);
        
        // 線條寬度在 30 到 60 之間
        let w = random(30, 60);
        
        // 亂數顏色
        let cStr = random(palette);
        let c = color(cStr);
        // 加入透明特效 (alpha 150/255)
        c.setAlpha(150);
        
        // 搖晃參數 (利用 noise)
        let swaySpeed = random(0.005, 0.02); // 搖晃速度不一樣
        let swayOffset = random(1000);       // 每個水草讀取 noise 的位置不同
        
        // 將屬性存入陣列
        grasses.push({
            x: x,
            h: h,
            w: w,
            c: c,
            swaySpeed: swaySpeed,
            swayOffset: swayOffset
        });
    }
}

function draw() {
    // 背景顏色 caf0f8
    background('#caf0f8');
    
    // 使用 BLEND 模式處理透明重疊
    blendMode(BLEND);
    
    // --- 繪製水草 ---
    noFill();
    strokeCap(ROUND); // 讓線條端點圓滑
    
    for (let g of grasses) {
        stroke(g.c);
        strokeWeight(g.w);
        
        beginShape();
        
        // curveVertex 需要重複第一個點作為起始控制點
        // 水草根部固定在視窗底部 (稍微延伸出去一點比較好看)
        let rootY = height + 30;
        curveVertex(g.x, rootY);
        curveVertex(g.x, rootY);
        
        // 將水草分成多個節點來繪製，產生彎曲效果
        let segments = 10;
        for (let i = 1; i <= segments; i++) {
            // progress 0 (底) -> 1 (頂)
            let progress = i / segments;
            
            // 計算目前的 Y 座標 (由下往上)
            let currentY = rootY - g.h * progress;
            
            // 利用 noise 產生搖晃位移
            // noise(時間 * 速度 + 每個水草的偏移 + 高度變化)
            let nVal = noise(frameCount * g.swaySpeed + g.swayOffset + progress * 2);
            
            // map 將 noise (0~1) 轉換為搖晃距離 (-80 ~ 80)
            // 乘上 (progress * progress) 讓根部不動，越上面搖晃越大
            let sway = map(nVal, 0, 1, -100, 100) * (progress * progress);
            
            let currentX = g.x + sway;
            
            curveVertex(currentX, currentY);
        }
        
        // curveVertex 需要重複最後一個點作為結束控制點
        // 這裡我們直接讓最後一個計算出的點重複一次即可
        endShape();
    }
    
    // --- 繪製水泡 ---
    // 隨機產生新水泡
    if (random(1) < 0.03) {
        bubbles.push(new Bubble());
    }
    
    for (let i = bubbles.length - 1; i >= 0; i--) {
        bubbles[i].update();
        bubbles[i].display();
        if (bubbles[i].isDead()) {
            bubbles.splice(i, 1);
        }
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    // 重設可以重新生成水草位置，或者保留原樣
    grasses = [];
    setup();
}

// --- 水泡類別 ---
class Bubble {
    constructor() {
        this.x = random(width);
        this.y = height + 20;
        this.size = random(5, 15);
        this.speed = random(2, 5);
        this.popHeight = random(height/3, height - 100); // 在隨機高度破掉
        this.popping = false;
        this.popTimer = 0; // 用來控制破掉動畫的時間
    }
    
    update() {
        if (!this.popping) {
            this.y -= this.speed;
            this.x += random(-1, 1); // 微微左右抖動
            if (this.y < this.popHeight) {
                this.popping = true;
            }
        } else {
            this.popTimer++;
        }
    }
    
    display() {
        noFill();
        
        if (this.popping) {
            // 破掉的效果：一個擴大並消失的圓圈
            let alpha = map(this.popTimer, 0, 10, 255, 0);
            let r = this.size * (1 + this.popTimer * 0.5); // 半徑擴大
            stroke(255, alpha);
            strokeWeight(2);
            ellipse(this.x, this.y, r);
        } else {
            // 正常上升的氣泡
            stroke(255, 180);
            strokeWeight(2);
            ellipse(this.x, this.y, this.size);
            
            // 加一個小白點當高光
            noStroke();
            fill(255, 150);
            ellipse(this.x - this.size*0.2, this.y - this.size*0.2, this.size*0.3);
        }
    }
    
    isDead() {
        // 如果正在破掉且動畫播完了(超過10幀)，就移除
        return this.popping && this.popTimer > 10;
    }
}