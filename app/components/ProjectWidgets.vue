<script setup lang="ts">
defineProps<{kind:'piano'|'compare'|'e2ee'|'bots'}>();
const playing=ref(false),tempo=ref(100),beat=ref(0),comparison=ref(50),view=ref('flow'),step=ref(0),botPlaying=ref(false),dragging=ref(false);
const notes=['C','E','G','E','C','G','E','C'];
const board=ref<HTMLElement|null>(null);
let frame=0,start=0,initial=0,botTimer:ReturnType<typeof setInterval>|undefined;
function pause(){playing.value=false;cancelAnimationFrame(frame);}
function play(){if(playing.value){pause();return;}playing.value=true;start=performance.now();initial=beat.value;const tick=(now:number)=>{beat.value=(initial+(now-start)*tempo.value/60000)%8;if(playing.value)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);}
function changeTempo(){if(playing.value){pause();play();}}
function jumpKey(key:string){pause();const idx=notes.indexOf(key);if(idx>=0)beat.value=idx;}
function updateCompare(clientX:number){
 if(!board.value)return;
 const r=board.value.getBoundingClientRect();
 comparison.value=Math.max(0,Math.min(100,Math.round(((clientX-r.left)/Math.max(r.width,1))*100)));
}
function onCompareDown(e:PointerEvent){
 dragging.value=true;
 (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
 updateCompare(e.clientX);
}
function onCompareMove(e:PointerEvent){if(dragging.value)updateCompare(e.clientX);}
function onCompareUp(){dragging.value=false;}
function stopBotSequence(){botPlaying.value=false;if(botTimer){clearInterval(botTimer);botTimer=undefined;}}
function playBotSequence(){
 if(botPlaying.value){stopBotSequence();return;}
 botPlaying.value=true;step.value=0;
 botTimer=setInterval(()=>{if(step.value>=2){stopBotSequence();}else{step.value++;}},650);
}
onBeforeUnmount(()=>{pause();stopBotSequence();});
</script>
<template>
 <div v-if="kind==='piano'" class="widget piano-widget"><p class="eyebrow">Original sample · silent visual playback</p><div class="piano-keys" role="group" aria-label="Interactive sample piano keys"><button v-for="key in ['C','D','E','F','G','A','B']" :key="key" type="button" :class="{lit:notes[Math.floor(beat)]===key}" :aria-pressed="notes[Math.floor(beat)]===key" @click="jumpKey(key)">{{key}}</button></div><div class="widget-controls"><button type="button" @click="play" :aria-pressed="playing">{{playing?'Pause':'Play sample'}} <span aria-hidden="true">{{playing?'Ⅱ':'▷'}}</span></button><label>Tempo {{tempo}} BPM<input v-model.number="tempo" type="range" min="40" max="180" @input="changeTempo"/></label><label>Position {{Math.floor(beat)+1}} / 8<input v-model.number="beat" type="range" min="0" max="7.99" step=".01" @input="pause"/></label></div></div>
 <div v-else-if="kind==='compare'" class="widget comparison"><p class="eyebrow">Fictional sample · evidence comparison (drag board or use slider)</p><div ref="board" class="compare-board" :class="{dragging}" @pointerdown="onCompareDown" @pointermove="onCompareMove" @pointerup="onCompareUp" @pointercancel="onCompareUp"><div class="compare-base"><b>Record A</b><p>Display name: Sample account</p><p>Reference: DEMO-001</p><p>Attachment: example-a.png</p></div><div class="compare-reveal" :style="{clipPath:`inset(0 ${100-comparison}% 0 0)`}"><b>Record B</b><p>Display name: Sample account</p><p>Reference: DEMO-002</p><p>Attachment: example-b.png</p></div><i :style="{left:comparison+'%'}" aria-hidden="true"/></div><label>Compare records {{comparison}}%<input v-model.number="comparison" type="range" min="0" max="100"/></label><p class="small">Sample records only. No account verdict.</p></div>
 <div v-else-if="kind==='e2ee'" class="widget"><div class="widget-tabs" role="group" aria-label="E2EE illustration view"><button type="button" :aria-pressed="view==='flow'" @click="view='flow'">Boundaries</button><button type="button" :aria-pressed="view==='sample'" @click="view='sample'">Sample data</button></div><div v-if="view==='flow'" class="boundary-flow"><span>Caller login</span><span>Signal · encryption</span><span>Noise · transport</span></div><pre v-else><code>// Illustrative data, not a toolkit API call
const message = { text: 'Hello, Sky.' }
// Caller supplies loginFca or fcaApi.
// DeviceStore retains cryptographic state.</code></pre></div>
 <div v-else class="widget"><p class="eyebrow">Conceptual message flow</p><div class="widget-tabs" role="group" aria-label="Inspect message flow"><button v-for="(label,i) in ['Event','Handler','Response']" :key="label" type="button" :aria-pressed="step===i" @click="stopBotSequence();step=i">{{label}}</button><button type="button" :aria-pressed="botPlaying" @click="playBotSequence">{{botPlaying?'Stop':'Replay flow ↻'}}</button></div><div class="bot-stage-track" aria-hidden="true"><span v-for="(s,i) in ['01 Event','02 Handler','03 Response']" :key="s" :class="{active:step===i,passed:step>i}">{{s}}</span></div><p>{{['Receive an incoming message.','Handle the message within the bot.','Send a reply.'][step]}}</p></div>
</template>
