export const clamp = value => Math.max(0,Math.min(100,value));
export function luminosity(hex) {
 const rgb=hex.match(/[\da-f]{2}/gi)?.map(n=>parseInt(n,16)/255) || [.5,.5,.5];
 return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
export function nearestFamily(hex,rules) {
 const rgb=value=>value.match(/[\da-f]{2}/gi)?.map(n=>parseInt(n,16)) || [128,128,128];
 const source=rgb(hex);
 return Object.entries(rules.families).map(([name,color])=>[name,rgb(color).reduce((sum,n,i)=>sum+(n-source[i])**2,0)]).sort((a,b)=>a[1]-b[1])[0]?.[0] || 'gris';
}
export const familyOf=(item,rules)=>item.engineColorFamily || rules.garmentFamilies[item.id] || nearestFamily(item.primaryColor,rules);
function familyScore(a,b,rules) { return rules.matrix[a]?.[b] ?? rules.matrix[b]?.[a] ?? (rules.neutralFamilies.includes(a)||rules.neutralFamilies.includes(b)?90:rules.color.unknownPair); }
export function colorPair(a,b,rules) {
 const fa=familyOf(a,rules),fb=familyOf(b,rules);
 const contrast=Math.abs(luminosity(a.primaryColor)-luminosity(b.primaryColor));
 const textured=a.illustration.texture || b.illustration.texture || a.category!==b.category;
 const uniform=fa===fb && contrast<rules.color.contrastThreshold;
 let score=familyScore(fa,fb,rules)-(uniform?rules.color.uniformPenalty*(textured?.5:1):0);
 const accents=[...a.secondaryColors.map(color=>familyScore(nearestFamily(color,rules),fb,rules)),...b.secondaryColors.map(color=>familyScore(fa,nearestFamily(color,rules),rules))];
 if(accents.length) score=score*(1-rules.color.secondaryWeight)+accents.reduce((s,n)=>s+n,0)/accents.length*rules.color.secondaryWeight;
 const red=item=>item.illustration.model==='sport-shoe'&&item.secondaryColors.some(color=>nearestFamily(color,rules)==='rojo');
 const redClash=(red(a)&&rules.earthFamilies.includes(fb)) || (red(b)&&rules.earthFamilies.includes(fa));
 if(redClash) score-=rules.color.redAccentPenalty;
 return {score:clamp(score),families:[fa,fb],contrast,uniform,redClash};
}
export function colorCompatibility(outfit,rules,isOriginal=false) {
 const pairs=[[outfit.top,outfit.bottom],[outfit.top,outfit.shoes],[outfit.bottom,outfit.shoes]].map(([a,b])=>colorPair(a,b,rules));
 if(outfit.outer){const outerPairs=[outfit.top,outfit.bottom,outfit.shoes].map(item=>colorPair(outfit.outer,item,rules));const base=pairs.reduce((sum,pair,i)=>sum+pair.score*rules.color.pairWeights[i],0);return {score:clamp(base*.65+outerPairs.reduce((sum,p)=>sum+p.score,0)/3*.35),pairs:[...pairs,...outerPairs]};}
 return {score:clamp(pairs.reduce((sum,pair,i)=>sum+pair.score*rules.color.pairWeights[i],0)+(isOriginal?rules.color.originalReferenceBonus:0)),pairs};
}
