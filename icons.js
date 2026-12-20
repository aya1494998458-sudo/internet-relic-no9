// 每个字符代表一个像素，所有图标都可离线显示
const sprites={
pc:"..wwwwwwwwwwww/.wlllllllllllpw/.wlbbbbbbbbblpw/.wlbiiiiiiiblpw/.wlbiipiipiblpw/.wlbiipiipiblpw/.wlbiiiiiiiblpw/.wlbbbbbbbbblpw/.wlllllllllllpw/.wwwwwwwwwwwwww/.....plllp/...wwwwwwwwww/.wllllllllllypw/.pppppppppppppp",
cat:"............y/..bb......bb..y/..bwb....bwb/.ybwpbbbbpwb/..bwwwwwwwwb/.bwwwwwwwwwwb/.bwwbwwwwbwwb/bwppwwbbwwppwb/.bwwwwwwwwwwb/..bbwwwwwwbb/..bblpppplbb..bb/.bwbblyylbbwb.bwb/.bwwbwwwwbwwbbwb/..bbbbbbbbbbbb",
star:"......y/.....ywy/.....yyy/....ywwyy/yyyywwyyyyyyy/.ywwyyyyyyyo/..yyyyyyyyo/...yyyyyyo/..yyyyyyyyo/..yyyo.oyyo/..yo.....oo",
folder:".yyyyy/ywwwwwyyyyyyy/yoooooooooooy/yoyyyyyyyyyyyy/yywwwwwwwwwwwy/yywwyyyyyyyyyy/yyyyyyyyyyyyyy/yyyyyyyyyyyyyy/yyyyyyyyyyyyyy/ooooooooooooo",
mail:"wwwwwwwwwwwwww/wppwwwwwwwwppw/wpippwwwwppipw/wpwippppppiwpw/wpwwirrrriwwpw/wpwwirrrriwwpw/wpwipirriipwpw/wpipwwiiwwpipw/wppwwwwwwwwppw/wwwwwwwwwwwwww",
heart:".rrr...rrr/rwppr.rpppr/rwppprppppr/rpppppppppr/rpppppppppr/.rpppppppr/..rpppppr/...rpppr/....rpr/.....r",
book:"..wwwwwwwwww/.wpppppppppr/wprppppppppr/wprpwwwwwppr/wprppppppppr/wprpwwwppppr/wprppppppppr/wprppppppppr/wprppppppppr/wwwwwwwwwwwr/.llllllllllr",
clock:"....lllll/..llwwwwwll/.lwwwwiwwwwl/.lwwwwiwwwwl/lwwwwwiwwwwwl/lwwwwwiwwwwwl/lwwwwwiiiwwwl/lwwwwwwwwwwwl/.lwwwwwwwwwl/..llwwwwwll/....lllll",
calendar:"..w......w/rrrrrrrrrrrr/rpwpprpppwpr/rrrrrrrrrrrr/wwwwwwwwwwww/wwiiwiiwiiww/wwwwwwwwwwww/wwiiwiiwiiww/wwwwwwwwwwww/llllllllllll",
dice:"..wwwwwwww/.wlllllllpw/wlllllllllpw/wliillllllpw/wliillllllpw/wlllliilllpw/wlllliilllpw/wllllllliipw/wllllllliipw/wppppppppppw/.wwwwwwwwww",
game:"..llll....llll/.lwwwllllllwwwl/.lwiwwwwwwwwrwl/lwiiiwwwwwywwwpl/lwwiwwwwwwwwwwpl/lwwwllllllllwwpl/lllp........plll",
chat:"..aaaaaaaaaa/.awwwwwwwwwwa/awwwwwwwwwwwwa/awwiiwiiwiiwwa/awwwwwwwwwwwwa/.aaaaaaaaaaaa/...aa/..a"
}
function icon(name,size=22){
 const colors={b:'#282144',w:'#fff7ed',l:'#c6bdff',i:'#574a93',r:'#ef709e',p:'#ffbade',y:'#ffdc79',o:'#de884d',a:'#86e2de'}
 const rows=sprites[name].split('/'), width=Math.max(...rows.map(r=>r.length))
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 ${width} ${rows.length}" shape-rendering="crispEdges">${rows.map((row,y)=>[...row].map((c,x)=>colors[c]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"/>`:'').join('')).join('')}</svg>`
}
