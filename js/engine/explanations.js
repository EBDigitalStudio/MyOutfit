export function explainOutfit(result,context={}) {
 const {top,bottom,shoes,outer}=result.garments;
 const pairs=result.colors.pairs;
 const reasons=[`${top.name} y ${bottom.name}: la pareja ${pairs[0].families.join(' / ')} obtiene ${Math.round(pairs[0].score)}/100 en armonía cromática.`];
 if(pairs[1].score>=85&&pairs[2].score>=85) reasons.push(`${shoes.name} acompaña favorablemente los colores de ambas prendas.`);
 else reasons.push(`${shoes.name} aporta ${pairs[1].contrast>.25?'contraste de luminosidad':'continuidad tonal'} respecto de la parte superior.`);
 const best=result.styles[0];
 reasons.push(`El conjunto se acerca al estilo ${best.name.toLowerCase()} (${Math.round(best.score)}/100), a partir de los cortes, colores y detalles de las prendas seleccionadas.`);
 if(top.secondaryColors.some(color=>shoes.primaryColor.toLowerCase()===color.toLowerCase())) reasons.push('El calzado recupera un color secundario de la parte superior.');
 if(context.climate) reasons.push(`${bottom.name} recibe ${context.climate==='Mucho calor'&&bottom.category==='shorts'?'una valoración favorable por su corte corto':context.climate==='Fresco'&&bottom.category!=='shorts'?'una valoración favorable por cubrir las piernas':'la valoración del corte y la cobertura'} para clima ${context.climate.toLowerCase()}.`);
 if(result.originalNumber) reasons.push(`Es la recomendación ${Number(result.originalNumber)<=52?'original':'seleccionada'} ${result.originalNumber}; recibe una referencia cromática favorable de 1,5 puntos, sin reemplazar la evaluación contextual.`);
 if(outer)reasons.push(`${outer.name} se evalúa también frente a la camisa, el pantalón y el calzado.${outer.suitId&&outer.suitId===bottom.suitId?' El saco y el pantalón pertenecen al mismo traje.':''}`);
 if(top.id==='CM03'&&bottom.id==='PV01'&&shoes.id==='C10')reasons.push('La camisa blanca contrasta con el pantalón negro; los Derby mantienen una formalidad coherente'+(outer?' junto al saco.':'.'));
 if(top.id==='CF01'&&bottom.colorFamily==='negro')reasons.push('Los detalles oscuros de la camiseta crema del Barcelona conectan con el jean negro.');
 if(top.id==='CM01'&&bottom.category==='shorts'&&shoes.id==='C08')reasons.push('La camisa celeste y el short crean una base fresca; el zapato marrón aporta contraste cálido para un contexto smart casual informal.');
 if(shoes.illustration.model==='sport-shoe')reasons.push('El calzado deportivo acompaña una combinación informal; no corresponde a un evento formal estricto.');
 const improvements=[];
 if(result.conflict)improvements.push(result.conflict);
 if(pairs.some(pair=>pair.uniform)) improvements.push('Podés sumar contraste de tonalidad o textura cambiando una de las prendas de color similar.');
 if(pairs.some(pair=>pair.redClash)) improvements.push('Un calzado con menos acentos rojos puede dar más continuidad a los tonos tierra.');
 for(const criterion of result.breakdown.filter(item=>item.key!=='color'&&item.value<75)) improvements.push(`La adecuación de ${criterion.label.toLowerCase()} es de ${criterion.value}/100: probá alternativas para la prenda que más se aleje de esa preferencia.`);
 if(!improvements.length) improvements.push('No se detectan desajustes importantes con estas reglas. Podés explorar otro calzado para variar el carácter del conjunto.');
 const notes=['Evaluación estética orientativa; no es una medida científica ni un código de vestimenta.'];
 if(context.climate==='Fresco') notes.push('Este guardarropa es principalmente veraniego: las prendas disponibles no ofrecen protección suficiente para temperaturas bajas.');
 if(context.style==='Deportivo'||context.occasion==='Actividad deportiva') notes.push('El estilo deportivo no garantiza equipamiento técnico adecuado para un deporte específico.');
 return {reasons,improvements,notes};
}
