/// <reference path="./types.d.ts" />

const INPUTS_SIZE = 100;
const AUDIO_BUSES = ['M', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];

function prerenderVmixWeb() {
    let inputsHTML = '';
    let busHTML = ``;
    AUDIO_BUSES.forEach(
        (bus) =>
            (busHTML += `
      <div id="mixer-${bus}" class="tile has-audio hidden">
        <canvas class="volume-canvas" width="100" height="100"></canvas>
        <div class="tile-head mixer-header">
          <span class="tile-num">${bus}</span>
          <span class="tile-title">${getBusLabel(bus)}</span>
        </div>
        <div class="tile-row ctl-row">
          <div class="seg">
            <button class="bus-volume-minus cell" onclick="adjustBusVolume('${bus}', -3)" aria-label="Volume down" title="Volume down">−</button>
            <span class="volume-value cell-value"></span>
            <button class="bus-volume-plus cell" onclick="adjustBusVolume('${bus}', 3)" aria-label="Volume up" title="Volume up">+</button>
          </div>
          <button class="mute-btn cell cell-solo" onclick="toggleBusAudio('${bus}')" aria-label="Toggle bus audio" title="Toggle bus audio">
            <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><g class="sound-on"><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></g><g class="sound-off"><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/></g></svg>
          </button>
          ${bus === 'M' ? '' : `<button class="bus-M cell cell-solo" onclick="toggleSendToMaster('${bus}')" title="Send to Master">M</button>`}
        </div>
      </div>`),
    );

    for (let i = 1; i <= INPUTS_SIZE; i++) {
        inputsHTML += `
          <div id="input-${i}" class="tile has-audio hidden">
            <canvas class="volume-canvas" width="100" height="100"></canvas>
            <button class="tile-head preview-btn" onclick="previewInput(${i})">
              <span class="tile-num">${i}</span>
              <span class="input-title tile-title"></span>
            </button>
            <div class="tile-row">
              <div class="seg">
                ${[1, 2, 3, 4, 5, 6]
                    .map(
                        (n) =>
                            `<button class="overlay${n}-btn cell cell-overlay" onclick="overlayInput(${i}, ${n})" title="Overlay ${n}" aria-label="Overlay ${n}">${n}</button>`,
                    )
                    .join('')}
              </div>
              <button class="loop-btn cell cell-solo" onclick="loopInput(${i})" aria-label="Toggle loop" title="Toggle loop">
                <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>
              </button>
            </div>
            <div class="input-audio-row tile-row ctl-row">
              <div class="seg">
                <button class="input-volume-minus cell" onclick="adjustInputAudio(${i}, -1)" aria-label="Volume down" title="Volume down">−</button>
                <span class="input-audio-value cell-value"></span>
                <button class="input-volume-plus cell" onclick="adjustInputAudio(${i}, 1)" aria-label="Volume up" title="Volume up">+</button>
              </div>
              <button class="audio-btn cell cell-solo" onclick="muteInput(${i})" aria-label="Toggle audio" title="Toggle audio">
                <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><g class="sound-on"><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></g><g class="sound-off"><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/></g></svg>
              </button>
              <div class="seg">
                ${AUDIO_BUSES.map(
                    (bus) =>
                        `<button class="bus-${bus} audio-bus-btn cell" onclick="toggleAudioBus(${i}, '${bus}')" title="Send to bus ${bus}">${bus}</button>`,
                ).join('')}
              </div>
            </div>
          </div>`;
    }

    initScreenSliders();
    requireElementById('vmix-buses').innerHTML = busHTML;
    requireElementById('vmix-inputs').innerHTML = inputsHTML;
}

function renderScreenControls(screen: 'preview' | 'active', input: VmixInput): void {
    const root = requireElementById(screen + '-controls');
    const slider = requireElement<HTMLInputElement>('.screen-slider', root);
    const hasDuration = input.duration !== '0';
    // Only video and audio files can be restarted, paused or seeked. Slides just show progress.
    const timed = hasDuration && ['Video', 'AudioFile'].includes(input.type);

    slider.disabled = !timed;
    requireElement<HTMLButtonElement>('.restart-btn', root).disabled = !timed;
    requireElement<HTMLButtonElement>('.play-btn', root).disabled = !timed;
    if (hasDuration) {
        slider.max = input.duration;
        if (slider.dataset.dragging === undefined) {
            slider.value = input.position;
        }
    } else {
        slider.max = '1';
        slider.value = '0';
    }
    // The remaining time is the one an operator acts on, so it is the large one.
    const progress = getInputProgress(input);
    requireElementById(screen + '-progress').textContent = progress?.remaining ?? '';
    requireElement('.screen-position', root).textContent = progress?.position ?? '';
    requireElement('.screen-duration', root).textContent = progress?.duration ?? '';

    const running = timed && input.state === 'Running';
    requireElement('.icon-pause', root).classList.toggle('hidden', !running);
    requireElement('.icon-play', root).classList.toggle('hidden', running);
}

function initScreenSliders(): void {
    (['preview', 'active'] as const).forEach((screen) => {
        const slider = requireElement<HTMLInputElement>(
            '.screen-slider',
            requireElementById(screen + '-controls'),
        );
        // Don't let the periodic refresh move the thumb while it is being dragged.
        slider.addEventListener('pointerdown', () => (slider.dataset.dragging = '1'));
        const release = () => setTimeout(() => delete slider.dataset.dragging, 300);
        slider.addEventListener('pointerup', release);
        slider.addEventListener('pointercancel', release);
        slider.addEventListener('change', () => seekScreen(screen, Number(slider.value)));
    });
}

async function renderVmixWeb() {
    const master = getMaster();
    if (master === null) {
        hideVmixWeb();
        return;
    }

    const vmixInfo = getVmixInfo(master);
    if (vmixInfo === null || vmixInfo.error || vmixInfo.value === null) {
        hideVmixWeb();
        return;
    }
    showVmixWeb();
    const info = vmixInfo.value;

    const active = info.inputs[info.active];
    const preview = info.inputs[info.preview];

    requireElementById('active-title').textContent = active.title;
    requireElementById('preview-title').textContent = preview.title;
    renderScreenControls('preview', preview);
    renderScreenControls('active', active);

    const screensElem = requireElementById('vmix-screens');
    const ftbBtn = requireElement('.ftb-btn', screensElem);
    ftbBtn.classList.toggle('btn-soft', !info.fadeToBlack); // solid red while fading to black

    const activeOnly = requireElementById<HTMLInputElement>('active-only').checked;

    const inputLength = info.inputs.length;
    for (let i = inputLength; i <= INPUTS_SIZE; i++) {
        const inputElem = requireElementById('input-' + i);
        inputElem.classList.add('hidden');
    }

    const enabledBuses = AUDIO_BUSES.filter((bus) => info.audio[getBusName(bus)] !== undefined);

    AUDIO_BUSES.forEach((bus) => {
        const mixerElem = requireElementById('mixer-' + bus);
        const busInfo = info.audio[getBusName(bus)];
        if (busInfo === undefined) {
            mixerElem.classList.add('hidden');
            return;
        }
        mixerElem.classList.toggle('is-muted', busInfo.muted !== 'False');
        mixerElem.classList.remove('hidden');
        const volumeElem = requireElement('.volume-value', mixerElem);
        volumeElem.innerHTML = Math.round(busInfo.volume) + '%';
        const volumeCanvas = requireElement<HTMLCanvasElement>('.volume-canvas', mixerElem);
        drawAudioLevels(volumeCanvas, busInfo);
        const muteBtn = requireElement('.mute-btn', mixerElem);
        setOn(muteBtn, busInfo.muted === 'False');
        if (bus !== 'M') {
            const sendToMasterBtn = requireElement('.bus-M', mixerElem);
            setOn(sendToMasterBtn, busInfo.sendToMaster === 'True');
        }
    });

    info.inputs.forEach((input: VmixInput, i: number) => {
        // Render input tile
        const inputElem = requireElementById('input-' + i);
        inputElem.classList.remove('hidden');
        const inputTitleElem = requireElement('.input-title', inputElem);
        const inputTitleTip = getInputTitleTip(input, info.inputs);
        inputTitleElem.innerHTML = getResponsiveTitle(input.title);
        inputTitleElem.setAttribute('title', inputTitleTip);
        const previewBtn = requireElement('.preview-btn', inputElem);
        previewBtn.setAttribute('title', inputTitleTip);
        // Tally state: colored outline and header.
        inputElem.classList.toggle('tally-program', i === info.active);
        inputElem.classList.toggle('tally-preview', i === info.preview && i !== info.active);
        const hasAudio = input.volume !== undefined;
        inputElem.classList.toggle('is-muted', hasAudio && input.muted !== 'False');

        // "Active only": program, preview, anything in an overlay, or unmuted audio.
        const inOverlay = [1, 2, 3, 4, 5, 6].some((n) => info.overlays[n] === i);
        const isActive =
            i === info.active ||
            i === info.preview ||
            inOverlay ||
            (hasAudio && input.muted === 'False');
        const hideInput = activeOnly && !isActive;
        inputElem.classList.toggle('hidden', hideInput);
        inputElem.classList.toggle('has-audio', hasAudio);

        for (let n = 1; n <= 6; n++) {
            setOn(requireElement('.overlay' + n + '-btn', inputElem), info.overlays[n] === i);
        }

        const audioBtn = requireElement('.audio-btn', inputElem);
        setOn(audioBtn, input.muted === 'False');
        if (!hasAudio) {
            audioBtn.classList.add('invisible');
        } else {
            audioBtn.classList.remove('invisible');
        }
        const loopBtn = requireElement('.loop-btn', inputElem);
        setOn(loopBtn, input.loop === 'True');
        if (input.type === 'Image') {
            loopBtn.classList.add('invisible');
        } else {
            loopBtn.classList.remove('invisible');
        }
        const volumeCanvas = requireElement<HTMLCanvasElement>('.volume-canvas', inputElem);
        if (hasAudio) {
            volumeCanvas.classList.remove('hidden');
            drawAudioLevels(volumeCanvas, input);
        } else {
            volumeCanvas.classList.add('hidden');
        }

        const audioRow = requireElement('.input-audio-row', inputElem);
        if (!hasAudio) {
            audioRow.classList.add('hidden');
            return;
        }
        audioRow.classList.remove('hidden');

        const audioValue = requireElement('.input-audio-value', inputElem);
        audioValue.innerHTML = getInputAudioText(input);

        AUDIO_BUSES.forEach((bus) => {
            const busBtn = requireElement('.bus-' + bus, inputElem);
            busBtn.classList.toggle('hidden', !enabledBuses.includes(bus));
            setOn(busBtn, input.audiobusses.includes(bus));
        });
    });
}

function getMaster() {
    ensureMasterBox();
    const masterBox = getBoxes().find((box) => box.classList.contains('is-master'));
    return masterBox ? getBoxNumber(masterBox) : null;
}

function getMasterInfo() {
    const master = getMaster();
    const info = getVmixInfo(master)?.value;
    if (info === undefined || info === null) {
        const masterBox = getBox(master);
        if (masterBox !== null && getBoxHost(masterBox).trim() === '') {
            showNotice(
                `${getBoxName(masterBox) || getDefaultBoxName(master!)} has no address. Type it in the box first.`,
            );
        } else {
            showError('Internal Error', "Couldn't fetch vMix status for box " + master);
        }
        return null;
    }
    return info;
}

function getGroupTargetNumbers() {
    const master = getMaster();
    const masterBox = getBox(master);
    if (masterBox === null || !getBoxGroup(masterBox)) {
        return [];
    }

    return getBoxes()
        .filter((box) => getBoxGroup(box) && getBoxNumber(box) !== master)
        .map((box) => getBoxNumber(box));
}

function hideVmixWeb() {
    const vmixContainer = requireElementById('vmix-container');
    vmixContainer.classList.add('hidden');
}

function showVmixWeb() {
    const vmixContainer = requireElementById('vmix-container');
    vmixContainer.classList.remove('hidden');
}

function formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num: number) => String(num).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function getInputProgress(
    input: VmixInput,
): { position: string; duration: string; remaining: string } | null {
    if (input.duration === '0') return null;
    console.assert(['Video', 'AudioFile', 'Photos', 'PowerPoint'].includes(input.type));
    const duration = parseInt(input.duration);
    const position = parseInt(input.position);
    // Slides are counted, everything else is timed.
    const format = ['Photos', 'PowerPoint'].includes(input.type) ? String : formatTime;
    return {
        position: format(position),
        duration: format(duration),
        remaining: format(duration - position),
    };
}

function getInputAudioText(input: VmixInput): string {
    return Math.round(getEffectiveInputVolume(input)) + '%';
}

// Lights up a toggle button. The CSS picks the color: blue, or green for an overlay on air.
function setOn(btn: Element, on: boolean): void {
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
}
