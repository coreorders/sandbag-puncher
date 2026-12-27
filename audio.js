// Decoded buffers allow overlapping jabs and gapless looping. Local files
// fall back to media elements on browsers that block file:// fetches.
const defaultAudio = { music:true, effects:true, muted:false, musicLevel:36, effectLevel:78 };
class RingAudio {
    constructor() {
        this.clips = new Map();
        this.lastPlayed = new Map();
        this.voices = new Set();
        this.position = 0;
        this.glove = 0;
        this.options = {...defaultAudio};
        this.media = {};
        for (const name of ['rooftop','glove0','glove1','glove2','glove3','bell','rush','spark']) {
            const file = 'assets/audio/' + name + (name === 'rooftop' ? '.mp3' : '.wav');
            this.media[name] = new Audio();
            this.media[name].preload = location.protocol==='file:' ? 'auto' : 'none';
            this.media[name].src = file;
        }
        this.media.rooftop.loop = true;
        const Context = window.AudioContext || window.webkitAudioContext;
        if (Context && location.protocol !== 'file:') {
            try {
                this.ctx = new Context();
                this.music = this.ctx.createGain();
                this.effects = this.ctx.createGain();
                const master = this.ctx.createDynamicsCompressor();
                master.threshold.value = -8;
                master.knee.value = 6;
                master.ratio.value = 8;
                master.attack.value = .002;
                master.release.value = .09;
                this.music.connect(master);
                this.effects.connect(master);
                master.connect(this.ctx.destination);
                for (const [name,media] of Object.entries(this.media)) {
                    fetch(media.src).then(r=>r.arrayBuffer()).then(data=>this.ctx.decodeAudioData(data))
                        .then(buffer=>{
                            this.clips.set(name,buffer);
                            if(name==='rooftop') this.sync();
                        }).catch(()=>{
                            if(name==='rooftop'){ this.useMedia=true; this.sync() }
                        });
                }
            } catch { this.ctx = null }
        }
    }

    unlock() {
        this.ready = true;
        if(this.ctx && this.ctx.state!=='running') this.ctx.resume().catch(()=>{});
        this.sync();
    }

    sync(options=this.options) {
        this.options = options;
        const active = this.ready && !document.hidden && !options.muted;
        const volume = active && options.music ? options.musicLevel / 100 : 0;
        const sfx = active && options.effects ? options.effectLevel / 100 : 0;
        this.fxLevel = sfx;
        for (const voice of this.voices) {
            if (!sfx) { voice.pause(); this.voices.delete(voice) }
            else voice.volume = sfx * voice.mix;
        }
        if (this.ctx) {
            this.effects.gain.setTargetAtTime(sfx,this.ctx.currentTime,.005);
            this.music.gain.setTargetAtTime(volume,this.ctx.currentTime,.035);
        }
        if (!this.ctx || this.useMedia) {
            const track = this.media.rooftop;
            track.volume = volume;
            if (volume && track.paused) track.play().catch(()=>{});
            if (!volume) track.pause();
            return;
        }
        const buffer = this.clips.get('rooftop');
        if (!buffer) return;
        if (volume && !this.loop) {
            this.loop = this.ctx.createBufferSource();
            this.loop.buffer = buffer;
            this.loop.loop = true;
            this.loop.connect(this.music);
            this.started = this.ctx.currentTime;
            this.loop.start(0,this.position);
        } else if (!volume && this.loop) {
            this.position = (this.position + this.ctx.currentTime - this.started) % buffer.duration;
            this.loop.stop();
            this.loop = null;
        }
    }

    play(name, volume=1, rate=1, gap=0) {
        if (!this.fxLevel) return;
        const now = performance.now();
        if (now - (this.lastPlayed.get(name) ?? -Infinity) < gap) return;
        this.lastPlayed.set(name,now);
        const buffer = this.clips.get(name);
        if (!buffer) {
            const clip = this.media[name].cloneNode();
            clip.mix = volume;
            clip.volume = this.fxLevel * volume;
            clip.playbackRate = rate;
            clip.preservesPitch = false;
            this.voices.add(clip);
            clip.onended = ()=>this.voices.delete(clip);
            clip.play().catch(clip.onended);
            return;
        }
        const player = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        player.buffer = buffer;
        player.playbackRate.value = rate;
        gain.gain.value = volume;
        player.connect(gain);
        gain.connect(this.effects);
        player.start();
    }

    hit(big) {
        this.glove = (this.glove + 1) % 4;
        this.play('glove'+this.glove,big ? 1 : .78,big ? .83 : 1.04);
    }
}
const sound = new RingAudio();