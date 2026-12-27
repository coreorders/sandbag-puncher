// Pixel sprites share a dark ink outline and a limited palette.
const Art = (() => {
    const ink = '#100f26';
    const colors = {
        x:ink, r:'#f73541', R:'#bc1837', d:'#791936', h:'#ff7557', w:'#fff9e7', s:'#c9d6ee',
        a:'#7a81a6', b:'#434568', k:'#24233d', y:'#ffce34', Y:'#e8821c', o:'#a64620',
        l:'#ffff96', c:'#67edff', C:'#269bef', B:'#3250be', p:'#df67ff', P:'#843ddd', g:'#6cedb7'
    };
    const tiles = {
        glove: [
            '.....xxxxxx.....','...xxhhhhhRxx...','..xhhwrrrrrrRx..','.xhrhrrrrrrrrRx.',
            '.xhrrrrrrrrrrRx.','xrrrrrrrrrrrrRx.','xRrrrrrrRrrrRRx.','xRrrRRRxRRRRddx.',
            'xRRxrrrxxxxxdx..','.xxrhrrRRRddx...','..xrrrrRRddx....','...xRRRdddx.....',
            '....xxxswwsx....','.....xswwwssx...','......xxssxx....','........xx......'
        ],
        coin: [
            '....xxxxxx....','..xxlyyyyyxx..','.xlyyYYYYyyYx.','.xlyYoYYoYyYx.',
            'xlyYolyyyoYyYx','xlyYoyYYyoYyYx','xyyYoyYYyoYyYx','xyyYoyYYyoYyYx',
            'xYyYoyyyyoYyox','.xYyYoYYoYyox.','.xYyyYYYYyyox.','..xxYyyyyoxx..','....xxxxxx....'
        ],
        heart:['.xxx..xxx.','xhhrxxrrrx','xhrrrrrrRx','xrrrrrrrRx','xrrrrrrRRx','.xrrrrRRx.','..xrRRRx..','...xRRx...','....xx....'],
        sword:[
            '.............xxx','...........xxswx','..........xswssx','.........xswssax',
            '........xswssax.','.......xswssax..','..xx..xswssax...','..xyxxswssax....',
            '..xlyywssax.....','...xylyyax......','....xYylyxx.....','...xRrxYyyx.....',
            '..xRrxx.xxx.....','.xyyx...........','.xYx............','..x.............'
        ],
        // Unique items use 20 × 20 silhouettes so their details survive small loot slots.
        '송곳': [
            '...................w',
            '.................xwx',
            '................xwsx',
            '............c..xwsx.',
            '...........cwcxwsx..',
            '............cxwsx...',
            '............xwsx....',
            '...........xwsx.....',
            '.......xx.xwsx......',
            '......xlyxwsx.......',
            '.....xYylyax........',
            '....xxrYylyx........',
            '..xxhhrRYYx.........',
            '.xhwhrrRdx..........',
            'xhhrrrRdx...........',
            'xhrRrRdx............',
            'xrrRRdx.............',
            'xRRddx..............',
            '.xddx...............',
            '..xx................'
        ],
        '전동드릴': [
            '....................',
            '..xxxxxxxxxx........',
            '.xlllyyyyyYxx.......',
            'xlyyyyyyyYxssxx.....',
            'xlyxxyyyYyxabksx....',
            'xlyyyyxxyYxabksxwsws',
            'xyyxxxyyyYxabkxasasa',
            'xYyyyyyyYYxbaxx.....',
            '.xYYYoooooxxx.......',
            '..xxxbbxxRx.........',
            '....xakxxRx.........',
            '...xybkxxx..........',
            '...xybkx............',
            '..xYybkx............',
            '..xxbbkxx...........',
            '.xlyyyyyYx..........',
            'xyyyyyYYYox.........',
            'xbkbbbkkrrx.........',
            'xxxxxxxxxxx.........',
            '....................'
        ],
        '골아일체': [
            '....................',
            '..xx............xx..',
            '.xwwx..xxxxxx..xwwx.',
            'xwwwxxxwwwwwwxxxwwwx',
            'xsssxwwwwwwwwwsxsssx',
            '.xxswwwwwwwwwwssxx..',
            '...xwwwwwwwwwwssx...',
            '...xwwxxwwwwxxssx...',
            '...xsxxxxwwxxxxsx...',
            '...xwxggxxxxggxax...',
            '...xssxxswwsxxsax...',
            '....xssswxxwssax....',
            '....xxswwxxwwsx.....',
            '...xwxxswsswsxxs....',
            '..xwsxxwxwwxwxxwsx..',
            '.xwwxxxsxssxsxxswsx.',
            'xwwssx.xxxxxx.xsswwx',
            'xssxx..........xxssx',
            '.xx..............xx.',
            '....................'
        ],
        '장수말벌침': [
            '.........xxx........',
            '........xcwcx.......',
            '.......xcwwsx..xxx..',
            '.......xcwssxxxhhyx.',
            '.......xcsaxxYhyyYx.',
            '.......xxaxkyyyxYox.',
            '......xlyxkkyyxkxx..',
            '.....xlyyyxxYxkxxxx.',
            '....xxxyyyYxxxcwwwcx',
            '...xyyxxYYokxcswwwcx',
            '...xyyyxxxkxxccsscx.',
            '...xkxYYoox..xxxxx..',
            '...xsxkkxx..........',
            '...xsxxx............',
            '..xwsx..............',
            '..xsx...g...........',
            '.xsx...gwg..........',
            '.xx....ggg..........',
            'x.......g...........',
            '....................'
        ],
        '해골폭풍': [
            '....................',
            '........xxxxx.......',
            '...CC.xxwwwwsxx.....',
            '.Cc..xwwwwwwwssx.C..',
            'cc..xwwwssssssax..c.',
            'Cc..xsxxssasxxax..cC',
            '.Cc.xxpPxssxpPxx..Cc',
            '...Cxxxxsxxsxxx..ccC',
            '..B..xswsssswax.ccB.',
            '.Cc..xaxwxxwaxccCB..',
            'cwc..BxxxxxxccCB....',
            'CccwwwwwwcccCB..c...',
            '.BCCccccCCBB..ccC...',
            '...xBBBB....CwcC....',
            '....CcccccccCCB.....',
            '.....BCCCCCBB.......',
            '......B...cC........',
            '.......cccB.........',
            '......ccB...........',
            '.....C..............'
        ],
        '어처구니': [
            '..............xxx...',
            '.............xlyYx..',
            '.............xyYox..',
            '.............xYyox..',
            '.............xyYox..',
            '......xxxxxxxxyYox..',
            '...xxxsswwwwsxYyoxx.',
            '..xwwwsssssssaYYoax.',
            '.xwsssaaxxxsaaxxxaax',
            'xwssasssbbbsssssaaax',
            'xsswwssssssssaaaaabx',
            'xaasswwwwssssaabbbbx',
            'xbbaaassssssabbbbkbx',
            '.xxbbbaaaabbbbkkkxx.',
            'xssxxxxxxxxxxxxxxaax',
            'xasswwssssssssaaabbx',
            'xbbaaaasaasaaabbbbkx',
            '.xxbbbbabbbbbkkkkxx.',
            '...xxxxxxxxxxxxxx...',
            '....................'
        ],
        '악마 샌드백': [
            '.......xx..xx.......',
            '.x....xaaxxaax....x.',
            'xyx.xxxxxxxxxxxx.xyx',
            'xlyxabbkkkkbbbkkxyYx',
            'xlyyxkkkkkkkkkkxyYYx',
            '.xlyYxxxxxxxxxxYyYx.',
            '..xxYpPPPPPPPPPoxx..',
            '...xppPPPPPPPPPBx...',
            '...xpxxPPPPPPxxBx...',
            '...xpxlxxPPxxlxBx...',
            '...xpxyyxxxxyyxBx...',
            '...xpPxxPPPPxxPBx...',
            '...xpPPxxxxxxPPBx...',
            '...xpPPxwwwwxPPBx...',
            '...xPPPPPPPPPPPBx...',
            '...xxxxxxYYxxxxxx...',
            '...xkbsxylyYxsbkx...',
            '...xxxxxxyyxxxxxx...',
            '....xPPPPPBBBBBx....',
            '.....xxxxxxxxxx.....'
        ],
        '오목거울 반지': [
            '.........xxxx.......',
            '.......xxllyYxx.....',
            '......xlyyyyyYYx..w.',
            '.....xlyxBBBBxYoxwww',
            '....xlyxBCccwCxYx.w.',
            '....xlyBCccwwcBYx...',
            '....xlyBCcwwccBYx...',
            '....xyYBCwwccCBYx...',
            '....xYyxCwccCBxox...',
            '...xlyYyxBBBBxYox...',
            '..xlyyYyyyyyyYYox...',
            '.xlyYoxxYYYYYoxYx...',
            '.xyYox..xxxxxxYyx...',
            '.xlYx.......xYyYx...',
            '.xyYx......xYyYx....',
            '.xYyox....xYyYx.....',
            '..xYyyxxxxYyYx......',
            '...xYyyyyYYox.......',
            '....xxYYYYxx........',
            '......xxxx..........'
        ],
        ring:[
            '......xxxx......','....xxwwccxx....','...xwcccCCCBx...','...xcCcCCBBBx...',
            '....xCBCCBBx....','...xyxCBBBxYx...','..xlyyxBBxyyYx..','.xlyYoxxxxooyox.',
            '.xlyox....xoyox.','.xyYox....xoyox.','.xYyox....xoyox.','..xyyox..xoyYx..',
            '...xYyyxxYyyx...','....xYyyyyYx....','.....xxxxxx.....'
        ],
        bag:['.....xxxxxx.....','....xYyyyyYx....','..xxxxooooxxxx..','..xYyyyyyyyYox..','.xyyhYYYYYYYrox.',
            '.xyYYYYYYYYYrox.','.xYooooooooooox.','xxoxxxxxxxxxxoxx','xyoxYyyyyyyYxoyx','xYoxYooYYoooxoox','xYoxYoolloooxoox','xYoxYYYYYYYYxoox',
            'xxoxooooooooxoxx','..xxxxxxxxxxxx..'],
        chest:['...xxxxxxxxxx...','..xylwwhhhhYYx..','.xyYrrrrrrrdYox.','.xyYRRRRRRRdYox.','.xyYRRRRRRRdYox.',
            'xlyyyyyyyyyyyyYx','xYYYyxllllxyYYox','xoooxxyxxyxxooox','xyYddxyxxyxddYox','xyYRRxyyyYxRRYox','xyYRRRxxxxRRRYox','xyYddddddddddYox','xYYYYYYYYYYYYYYx','.xxxxxxxxxxxxxx.'],
        skull:['....xxxxxx....','..xxwwwwwwxx..','.xwwwwwwwwssx.','xwwwwwwwwwwssx','xwwwwwwwwwwssx','xwwxxwwwwxxssx','xsxxxxwwxxxxsx',
            'xsxxxxwwxxxxsx','.xswwsxxswwsx.','..xxwsssswxx..','...xwxwwxwx...','...xsxssxsx...','....xxxxxx....'],
        fire:['.......x.....','......xyx....','.....xyYx....','..x.xyYYx.x..','..xYyYYYxxYx.','.xYYyYYYYYrx.','.xYYYYyYYYrx.',
            'xYYYYylyYrrrx','xrYYylllyYrrx','xrrYywllyYrrx','.xrrywwlyrrx.','..xrryyyrRx..','...xxxxxxx...'],
        bolt:['......xxxx','.....xyyYx','....xlyYx.','...xlyYx..','..xlyYxxx.','.xlyyyyyx.','xlyyyyyx..','xxxxyyx...','..xyyx....','.xyYx.....','.xYx......','..x.......'],
        shop:['..xxxxxxxxxxxx..','..xwwrrwwrrwwx..','.xwwrrrwwrrrwwx.','.xwwrrrwwrrrwwx.','xssRRRssssRRRssx','xwwrrrwwwwrrrwwx',
            '.xxYxxYxxYxxYxx.','..xykccccckyyx..','..xykccCCckyyx..','..xykCCCBBkyyx..','..xykkkkkkkyyx..','..xYYYYYYYYYYx..','.xxxxxxxxxxxxxx.'],
        trophy:['...xxxxxxxx...','...xlyyyYox...','xxxxlyyyYoxxxx','xyyxlyyyYoxyYx','xyxxlyyyYoxxYx','.xyxlyyyYoxYx.','..xxyyyyYoxx..','....xYyYox....','.....xyox.....','.....xyox.....','...xxlyyYxx...','...xYYYYYox...','...xxxxxxxx...'],
        star:['.....y.....','.....y.....','....yly....','....yly....','yyyylllyyyy','.yyylllyyy.','..yyyyyyy..','...yyyyy...','..yyyyyyy..','..yyy.yyy..','.yy.....yy.']
    };
    function icon(name, palette = {}) {
        const rows = tiles[name], canvas = document.createElement('canvas');
        canvas.width = rows[0].length;
        canvas.height = rows.length;
        const c = canvas.getContext('2d');
        rows.forEach((row,y)=>[...row].forEach((key,x)=>{
            if(key === '.') return;
            c.fillStyle = palette[key] || colors[key];
            c.fillRect(x,y,1,1);
        }));
        return canvas.toDataURL();
    }
    const sprites = Object.fromEntries(Object.keys(tiles).map(name=>[name, icon(name)]));

    // Draw in integer sprite coordinates, including stair-stepped curves.
    function brush(canvas,w,h) {
        canvas.width = w; canvas.height = h;
        const c = canvas.getContext('2d');
        function rect(x,y,w,h,color) {
            c.fillStyle = colors[color] || color;
            c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
        }
        function line(x,y,u,v,width,color) {
            const n = Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))) || 1;
            for(let i=0;i<=n;i++) rect(x+(u-x)*i/n,y+(v-y)*i/n,width,width,color);
        }
        function box(x,y,w,h,r,color) {
            for(let i=0;i<h;i++){
                const t = Math.max(0,r-Math.min(i,h-1-i)-.5);
                const inset = Math.round(r-Math.sqrt(r*r-t*t));
                rect(x+inset,y+i,w-2*inset,1,color);
            }
        }
        return {c,rect,line,box};
    }

    function bag(canvas, boss=false, hit=false, high=false, sparring=false) {
        const {rect:r, line:l, box:b} = brush(canvas,64,96);
        const [dark,mid,red,lit,shine] = sparring ? ['#11204a','#183c80','#137db6','#27bdcf','#8bfff4'] :
            boss ? ['#341444','#621980','#9827c0','#cd46ee','#fa8bff'] :
            high ? ['#55223b','#a44327','#e98021','#ffc53a','#fff183'] :
            ['#711432','#b81836','#ea2538','#ff4944','#ff8b66'];
        for(const x of [9,45]) {
            b(x,1,10,13,4,'x'); b(x+2,3,6,9,2,'a'); r(x+3,3,4,1,'w');r(x+4,5,2,6,'x');
        }
        b(3,7,58,88,11,'x');
        b(5,9,54,84,9,dark); b(6,9,50,82,8,mid); b(8,9,43,81,8,red);
        b(10,9,21,80,7,lit); b(22,12,16,77,6,red);
        r(7,20,1,60,shine); r(10,21,3,50,shine); r(13,18,3,19,shine);
        r(16,21,3,8,sparring?'#cbfcff':'#ffc2a1'); r(13,23,2,8,'w');
        r(10,55,2,9,lit); r(11,40,1,8,lit); r(52,26,2,45,mid);
        r(57,19,1,62,lit); r(56,20,1,22,red);
        r(45,20,4,9,mid);r(48,29,3,42,mid);r(46,63,2,9,mid);
        for(let x=9;x<56;x+=4) {r(x,23,2,1,mid);r(x,72,2,1,mid)}
        function belt(y,h) {
            b(2,y,60,h,4,'x'); b(4,y+2,56,h-4,2,'k');
            r(7,y+2,47,1,'b'); r(10,y+2,7,h-5,'b');r(11,y+2,2,h-6,'a');
            r(17,y+3,6,h-6,'#35324d'); r(51,y+3,6,h-5,'#171429');r(58,y+3,1,h-6,'b');
            for(let x of [8,20,42,54]){r(x,y+5,3,3,'x');r(x,y+4,2,2,'s');r(x+1,y+5,1,1,'a')}
        }
        belt(10,11); belt(75,13);
        b(24,73,16,16,3,'x');b(25,74,14,14,2,'Y');b(26,75,12,12,2,'k');
        tiles.star.forEach((row,i)=>[...row].forEach((v,j)=>{if(v!=='.')r(27+j,76+i,1,1,v)}));
        if(boss && !sparring) {
            for(let side of [0,1]) {
                const horn = (x,y,w,h,v)=>r(side ? 64-x-w : x,y,w,h,v);
                for(let i=0;i<15;i++) horn(0+Math.floor(i*i/22),4+i,4+Math.floor(i*.6),3,'x');
                for(let i=0;i<13;i++) horn(2+Math.floor(i*i/22),7+i,1+Math.floor(i*.6),1,i<8?'l':'Y');
            }
        }
        for(let side of [0,1]) {
            const f = (x,y,w,h,v)=>r(side?64-x-w:x,y,w,h,v);
            if(hit){
                for(let i=0;i<7;i++){f(17+i,36+i,4,3,'x');f(17+i,48-i,4,3,'x')}
            } else {
                f(16,38,13,10,'x');f(18,40,9,9,'x');f(18,39,9,7,boss?'y':'w');
                f(22,39,5,7,'x'); f(23,41,2,2,'w');
                for(let i=0;i<8;i++) f(14+i*2,33+i,3,4,'x');
            }
            f(14,50,3,2,mid);f(18,49,2,2,mid);
        }
        if(hit){b(26,51,12,13,5,'x');r(29,59,6,3,'h')}
        else {
            b(23,52,18,9,3,'x');r(25,54,14,5,'w');r(25,56,14,1,'a');
            r(29,54,1,2,'a');r(35,57,1,2,'a');
        }
    }

    function glove(canvas) {
        const {rect:r,box:b,line:l} = brush(canvas,72,178);
        // Forearm widens toward the player as the glove extends.
        for(let i=0;i<105;i++) {
            const inset=Math.max(0,15-Math.floor(i/5));
            r(inset,73+i,72-2*inset,1,'x');
            r(inset+3,73+i,66-2*inset,1,'#84354a');
            r(inset+3,73+i,58-2*inset,1,'#db664f');
            r(inset+5,73+i,42-2*inset,1,'#ff996c');
        }
        b(11,47,49,34,6,'x');b(14,50,43,28,3,'a');r(16,54,35,23,'s');
        r(17,58,8,17,'w');r(14,67,43,3,'k');r(14,63,43,2,'b');
        b(2,3,56,57,16,'x');b(5,6,50,51,14,'d');b(5,6,49,43,14,'R');
        b(7,6,46,36,12,'r');b(11,7,38,24,10,'h');b(17,12,34,23,10,'r');
        b(15,9,21,4,2,'#ffb085');r(11,14,5,3,'#ffb085'); r(18,9,10,2,'w');
        r(6,23,2,9,'h'); r(37,9,5,2,'#ffb085');
        l(15,44,24,49,2,'d'); l(22,49,35,49,2,'d');l(22,54,44,54,2,'R');
        b(38,22,30,36,12,'x');b(41,25,24,30,9,'d');b(42,25,22,25,9,'R');
        b(43,25,19,18,8,'r');b(46,26,13,7,3,'h');r(48,27,7,2,'#ffb085');
        r(46,52,5,2,'R');r(36,40,2,8,'d');r(34,45,2,4,'d');
    }
    sprites.weapon=sprites.sword;
    // Resolve at render time so old saves with emoji icons use the new artwork too.
    function itemSprite(item) {
        if (item.rarity === 'unique' && Object.hasOwn(sprites,item.name)) return sprites[item.name];
        return sprites[item.type];
    }
    return {sprites,brush,bag,glove,itemSprite};
})();