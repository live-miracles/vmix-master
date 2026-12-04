function customExecution(request: string): void {
    masterSlaveExecute(request);
}

function renderCustomFunctions() {
    const input = {
        name: 'input',
        type: 'number',
        placeholder: 'Input',
        value: '',
        width: 'w-16',
        min: '1',
        max: '100',
    };
    const gain = {
        name: 'gain',
        type: 'number',
        placeholder: '0-24',
        value: '',
        width: 'w-16',
        min: '0',
        max: '24',
    };
    const volume = {
        name: 'volume',
        type: 'number',
        placeholder: '0-100',
        value: '100',
        width: 'w-16',
        min: '0',
        max: '100',
    };
    const min = {
        name: 'min',
        type: 'number',
        placeholder: 'min',
        value: '',
        width: 'w-16',
        min: '0',
        max: '10000',
    };
    const sec = {
        name: 'sec',
        type: 'number',
        placeholder: 'sec',
        value: '',
        width: 'w-16',
        min: '0',
        max: '10000',
    };
    const ms = {
        name: 'ms',
        type: 'number',
        placeholder: 'ms',
        value: '3000',
        width: 'w-16',
        min: '0',
        max: '60000',
    };
    const output = {
        name: 'output',
        type: 'number',
        placeholder: '0',
        value: '',
        width: 'w-16',
        min: '0',
    };
    const scriptName = {
        name: 'script-name',
        type: 'text',
        placeholder: 'Script Name',
        value: '',
        width: 'w-36',
    };

    // A field sent as one named parameter of the request: Value, or SelectedName for titles.
    const arg = (
        key: 'Value' | 'SelectedName',
        label: string,
        placeholder: string,
        options: { type?: string; width?: string; min?: string; max?: string; step?: string } = {},
    ) => ({
        name: 'arg',
        key,
        label,
        placeholder,
        type: options.type ?? 'text',
        value: '',
        width: options.width ?? 'w-24',
        min: options.min,
        max: options.max,
        step: options.step,
    });
    const number = (
        label: string,
        placeholder: string,
        min?: string,
        max?: string,
        step?: string,
    ) =>
        arg('Value', label, placeholder, {
            type: 'number',
            width: placeholder.length > 5 ? 'w-20' : 'w-16',
            min,
            max,
            step,
        });
    const bus = arg('Value', 'Bus', 'A-G', { width: 'w-14' });
    const speed = number('Speed', '0-1', '0', '1', '0.1');
    const time = arg('Value', 'hh:mm:ss', '00:05:00', { width: 'w-24' });
    const field = arg('SelectedName', 'Field', 'optional', { width: 'w-28' });
    const text = arg('Value', 'Text', 'Text', { width: 'w-40' });

    const none: any[] = [];
    // Names are the vMix API function names. Functions that discard data, replace the whole
    // project or send keystrokes (OpenPreset, RemoveInput, ResetInput, SendKeys, ...) are left out.
    const groups: { title: string; buttons: any[] }[] = [
        {
            title: 'Outputs',
            buttons: [
                { func: 'StartExternal', inputs: none },
                { func: 'StopExternal', inputs: none },
                { func: 'StartStopExternal', inputs: none },
                { func: 'StartRecording', inputs: none },
                { func: 'StopRecording', inputs: none },
                { func: 'StartStopRecording', inputs: none },
                { func: 'StartMultiCorder', inputs: none },
                { func: 'StopMultiCorder', inputs: none },
                { func: 'StartStopMultiCorder', inputs: none },
                { func: 'Fullscreen', inputs: none },
                { func: 'StartSRTOutput', inputs: [output] },
                { func: 'StopSRTOutput', inputs: [output] },
                { func: 'StartStopSRTOutput', inputs: [output] },
                { func: 'StartStreaming', inputs: [number('Stream', 'all', '0')] },
                { func: 'StopStreaming', inputs: [number('Stream', 'all', '0')] },
                { func: 'StartStopStreaming', inputs: [number('Stream', 'all', '0')] },
                { func: 'Snapshot', inputs: [arg('Value', 'File name', 'snapshot.jpg')] },
            ],
        },
        {
            title: 'Transitions',
            buttons: [
                { func: 'FadeToBlack', inputs: none },
                { func: 'Transition1', inputs: none },
                { func: 'Transition2', inputs: none },
                { func: 'Transition3', inputs: none },
                { func: 'Transition4', inputs: none },
                { func: 'PreviewInputNext', inputs: none },
                { func: 'PreviewInputPrevious', inputs: none },
                { func: 'Stinger1', inputs: [input] },
                { func: 'Stinger2', inputs: [input] },
                { func: 'Stinger3', inputs: [input] },
                { func: 'Stinger4', inputs: [input] },
                { func: 'Fade', inputs: [input] },
                { func: 'Cut', inputs: [input] },
                { func: 'CutDirect', inputs: [input] },
                { func: 'QuickPlay', inputs: [input] },
                { func: 'PreviewInput', inputs: [input] },
                { func: 'ActiveInput', inputs: [input] },
                { func: 'SetFader', inputs: [number('T-bar', '0-255', '0', '255')] },
                ...[1, 2, 3, 4].map((n) => ({
                    func: 'SetTransitionDuration' + n,
                    inputs: [number('Duration ms', 'ms', '0')],
                })),
            ],
        },
        {
            title: 'Audio',
            buttons: [
                { func: 'MasterAudioOn', inputs: none },
                { func: 'MasterAudioOff', inputs: none },
                { func: 'BusAAudioOn', inputs: none },
                { func: 'BusAAudioOff', inputs: none },
                { func: 'BusBAudioOn', inputs: none },
                { func: 'BusBAudioOff', inputs: none },
                { func: 'SoloAllOff', inputs: none },
                { func: 'SetGain', inputs: [gain, input] },
                { func: 'SetVolume', inputs: [volume, input] },
                { func: 'SetVolumeFade', inputs: [volume, ms, input] },
                {
                    func: 'SetBalance',
                    inputs: [number('Balance', '-1 to 1', '-1', '1', '0.1'), input],
                },
                { func: 'SetMasterVolume', inputs: [volume] },
                { func: 'SetHeadphonesVolume', inputs: [volume] },
                { func: 'SetBusAVolume', inputs: [volume] },
                { func: 'SetBusBVolume', inputs: [volume] },
                { func: 'AudioOn', inputs: [input] },
                { func: 'AudioOff', inputs: [input] },
                { func: 'Audio', inputs: [input] },
                { func: 'Solo', inputs: [input] },
                { func: 'AudioBusOn', inputs: [bus, input] },
                { func: 'AudioBusOff', inputs: [bus, input] },
                { func: 'BusXAudio', inputs: [bus] },
                { func: 'BusXAudioOn', inputs: [bus] },
                { func: 'BusXAudioOff', inputs: [bus] },
                { func: 'BusXSendToMasterOn', inputs: [bus] },
                { func: 'BusXSendToMasterOff', inputs: [bus] },
            ],
        },
        {
            title: 'Overlays',
            buttons: [
                { func: 'OverlayInputAllOff', inputs: none },
                ...[1, 2, 3, 4].map((n) => ({ func: `OverlayInput${n}Off`, inputs: none })),
                ...[1, 2, 3, 4].map((n) => ({ func: `OverlayInput${n}Zoom`, inputs: none })),
                ...[1, 2, 3, 4].map((n) => ({ func: `OverlayInput${n}`, inputs: [input] })),
                ...[1, 2, 3, 4].map((n) => ({ func: `OverlayInput${n}In`, inputs: [input] })),
                ...[1, 2, 3, 4].map((n) => ({ func: `OverlayInput${n}Out`, inputs: none })),
            ],
        },
        {
            title: 'Playback',
            buttons: [
                { func: 'SetPosition', inputs: [min, sec, input] },
                { func: 'Play', inputs: [input] },
                { func: 'Pause', inputs: [input] },
                { func: 'PlayPause', inputs: [input] },
                { func: 'Restart', inputs: [input] },
                { func: 'Loop', inputs: [input] },
                { func: 'LoopOn', inputs: [input] },
                { func: 'LoopOff', inputs: [input] },
                { func: 'SetRate', inputs: [number('Rate', '0.1-4', '0.1', '4', '0.1'), input] },
                { func: 'NextItem', inputs: [input] },
                { func: 'PreviousItem', inputs: [input] },
                { func: 'NextPicture', inputs: [input] },
                { func: 'PreviousPicture', inputs: [input] },
            ],
        },
        {
            title: 'Countdowns',
            buttons: [
                { func: 'StartCountdown', inputs: [input] },
                { func: 'StopCountdown', inputs: [input] },
                { func: 'PauseCountdown', inputs: [input] },
                { func: 'SuspendCountdown', inputs: [input] },
                { func: 'SetCountdown', inputs: [time, input] },
                { func: 'ChangeCountdown', inputs: [time, input] },
                { func: 'AdjustCountdown', inputs: [number('Seconds', '+/- s'), input] },
            ],
        },
        {
            title: 'Titles',
            buttons: [
                { func: 'NextTitlePreset', inputs: [input] },
                { func: 'PreviousTitlePreset', inputs: [input] },
                { func: 'SelectTitlePreset', inputs: [number('Preset', '1', '1'), input] },
                { func: 'SetText', inputs: [field, text, input] },
                { func: 'SetTextVisible', inputs: [field, input] },
                { func: 'SetTextVisibleOn', inputs: [field, input] },
                { func: 'SetTextVisibleOff', inputs: [field, input] },
            ],
        },
        {
            title: 'Layers & Picture',
            buttons: [
                { func: 'LayerOn', inputs: [number('Layer', '1', '1'), input] },
                { func: 'LayerOff', inputs: [number('Layer', '1', '1'), input] },
                { func: 'LayerOnOff', inputs: [number('Layer', '1', '1'), input] },
                { func: 'SetZoom', inputs: [number('Zoom', '1 = 100%', '0', '5', '0.1'), input] },
                { func: 'SetAlpha', inputs: [number('Alpha', '0-255', '0', '255'), input] },
            ],
        },
        {
            title: 'PTZ',
            buttons: [
                { func: 'PTZHome', inputs: [input] },
                { func: 'PTZMoveStop', inputs: [input] },
                { func: 'PTZZoomStop', inputs: [input] },
                { func: 'PTZFocusAuto', inputs: [input] },
                ...['MoveUp', 'MoveDown', 'MoveLeft', 'MoveRight', 'ZoomIn', 'ZoomOut'].map(
                    (move) => ({ func: 'PTZ' + move, inputs: [speed, input] }),
                ),
            ],
        },
        {
            title: 'PlayLists',
            buttons: [
                { func: 'StartPlayList', inputs: none },
                { func: 'StopPlayList', inputs: none },
                { func: 'NextPlayListEntry', inputs: none },
                { func: 'PreviousPlayListEntry', inputs: none },
                { func: 'SelectPlayList', inputs: [arg('Value', 'PlayList', 'Name')] },
            ],
        },
        {
            title: 'Scripts',
            buttons: [
                { func: 'ScriptStopAll', inputs: none },
                { func: 'ScriptStart', inputs: [scriptName] },
                { func: 'ScriptStop', inputs: [scriptName] },
            ],
        },
    ];

    // How a function changes things, shown as the color of its Run button.
    const kindOf = (func: string) => {
        if (/StartStop/.test(func)) return 'toggle';
        if (/Start|On$/.test(func)) return 'on';
        if (/Stop|Off$/.test(func)) return 'off';
        return 'plain';
    };

    // "BusAAudioOn" -> "Bus A Audio On"
    const humanize = (func: string) =>
        func.replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/([a-z0-9])([A-Z])/g, '$1 $2');

    const searchText = (func: string) => (func + ' ' + humanize(func)).toLowerCase();

    const fieldLabels: Record<string, string> = {
        input: 'Input',
        gain: 'Gain dB',
        volume: 'Volume',
        min: 'Min',
        sec: 'Sec',
        ms: 'Fade ms',
        output: 'Output',
        'script-name': 'Script',
    };

    const playIcon =
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>';
    const searchIcon =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>';

    // A labelled field: the label sits inside the box, so a row stays one line high.
    const renderField = (input: any) => {
        const label = input.label ?? fieldLabels[input.name] ?? input.name;
        // A placeholder that repeats the label would only say it twice.
        const placeholder = input.placeholder === label ? '' : input.placeholder;
        return `
                <label class="fn-field">
                  <span>${label}</span>
                  <input
                    type="${input.type}"
                    placeholder="${placeholder}"
                    name="${input.name}"
                    class="${input.name}-param ${input.width}"
                    ${input.key ? `data-key="${input.key}"` : ''}
                    value="${input.value}"
                    min="${input.min ?? ''}"
                    max="${input.max ?? ''}"
                    step="${input.step ?? ''}" />
                </label>`;
    };

    // Every function is one row: its name, its fields and a Run button.
    const renderRow = (b: any) => `
            <div class="fn-row${b.inputs.length === 0 ? ' fn-row-plain' : ''}" data-kind="${kindOf(b.func)}" data-search="${searchText(b.func)}">
              <span class="fn-name" title="${b.func}">${humanize(b.func)}</span>
              <div class="fn-fields">${b.inputs.map(renderField).join('')}
                <button class="function-btn fn-run" data-func="${b.func}" aria-label="Run ${humanize(b.func)}" title="Run ${humanize(b.func)}">${playIcon}</button>
              </div>
            </div>`;

    const renderSection = (g: { title: string; buttons: any[] }) => `
          <section class="fn-section" data-group="${g.title}">
            <h4 class="fn-heading">${g.title}<span>${g.buttons.length}</span></h4>
            <div class="fn-list">${g.buttons.map(renderRow).join('')}</div>
          </section>`;

    const ALL = 'All';
    const total = groups.reduce((sum, g) => sum + g.buttons.length, 0);
    const tabs = [
        { title: ALL, count: total },
        ...groups.map((g) => ({ title: g.title, count: g.buttons.length })),
    ];

    // The selected category is remembered on this device.
    const TAB_KEY = 'vmix-master-function-tab';
    let activeTab = groups[0].title;
    try {
        const saved = localStorage.getItem(TAB_KEY);
        if (saved && tabs.some((t) => t.title === saved)) activeTab = saved;
    } catch {
        // Unreadable storage: start on the first category.
    }

    const toolbar = `
          <div class="fn-toolbar">
            <div class="fn-search">
              ${searchIcon}
              <input
                id="function-filter"
                type="search"
                placeholder="Search ${total} functions, e.g. volume or bus"
                aria-label="Search functions"
                autocomplete="off"
                spellcheck="false" />
              <kbd title="Press / to search">/</kbd>
            </div>
            <div class="fn-tabs" role="tablist" aria-label="Function categories">
              ${tabs.map((t) => `<button type="button" role="tab" class="fn-tab" data-tab="${t.title}">${t.title}<span>${t.count}</span></button>`).join('')}
            </div>
          </div>`;

    requireElementById('fn-mount').innerHTML =
        toolbar +
        `<div class="fn-body">${groups.map(renderSection).join('')}
          <p id="function-filter-empty" class="fn-empty hidden">No function matches.</p></div>`;

    const filter = requireElementById<HTMLInputElement>('function-filter');
    const tabButtons = document.querySelectorAll<HTMLElement>('.fn-tab');
    const sections = document.querySelectorAll<HTMLElement>('.fn-section');

    // Without a search only the selected category shows. A search looks through every category.
    const update = () => {
        const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
        const searching = words.length > 0;
        const stacked = searching || activeTab === ALL;
        let matches = 0;
        sections.forEach((section) => {
            let sectionMatches = 0;
            section.querySelectorAll('[data-search]').forEach((item) => {
                const text = item.getAttribute('data-search') ?? '';
                const show = words.every((word) => text.includes(word));
                item.classList.toggle('hidden', !show);
                if (show) sectionMatches++;
            });
            const inScope = stacked || section.dataset.group === activeTab;
            section.classList.toggle('hidden', !inScope || sectionMatches === 0);
            const heading = section.querySelector('.fn-heading')!;
            heading.classList.toggle('hidden', !stacked);
            heading.querySelector('span')!.textContent = String(sectionMatches);
            if (inScope) matches += sectionMatches;
        });
        tabButtons.forEach((tab) => {
            const selected = !searching && tab.dataset.tab === activeTab;
            tab.setAttribute('aria-selected', String(selected));
            tab.classList.toggle('fn-tab-dim', searching);
        });
        requireElementById('function-filter-empty').classList.toggle('hidden', matches > 0);
    };

    filter.addEventListener('input', update);
    filter.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && filter.value !== '') {
            filter.value = '';
            update();
            e.stopPropagation();
        }
    });
    tabButtons.forEach((tab) =>
        tab.addEventListener('click', () => {
            activeTab = tab.dataset.tab ?? ALL;
            filter.value = '';
            try {
                localStorage.setItem(TAB_KEY, activeTab);
            } catch {
                // Storage is optional.
            }
            update();
        }),
    );
    // "/" jumps to the search, unless the user is typing or a dialog is open.
    document.addEventListener('keydown', (e) => {
        const target = e.target as HTMLElement;
        if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
        if (target.closest('input, textarea, select, [contenteditable]')) return;
        if (document.querySelector('dialog[open]')) return;
        e.preventDefault();
        filter.focus();
        filter.select();
    });
    update();

    const executeBtn = requireElementById('execute-btn');
    executeBtn.onclick = () =>
        customExecution(requireElementById<HTMLInputElement>('rawRequest').value);

    document.querySelectorAll('.function-btn').forEach((btn) => {
        btn.onclick = () => {
            const container = btn.parentElement!;
            const inputParam = container.querySelector('.input-param');
            const gainParam = container.querySelector('.gain-param');
            const volumeParam = container.querySelector('.volume-param');
            const minParam = container.querySelector('.min-param');
            const secParam = container.querySelector('.sec-param');
            const msParam = container.querySelector('.ms-param');
            const scriptNameParam = container.querySelector('.script-name-param');
            const outputParam = container.querySelector('.output-param');

            let request = 'Function=' + btn.getAttribute('data-func');
            if (inputParam?.value) {
                request += '&Input=' + inputParam.value;
            }
            if (gainParam?.value) {
                request += '&Value=' + gainParam.value;
            }
            if (volumeParam?.value && msParam?.value) {
                request += '&Value=' + volumeParam.value + ',' + msParam.value;
            } else if (volumeParam?.value) {
                request += '&Value=' + volumeParam.value;
            }
            if (minParam?.value && secParam?.value) {
                request +=
                    '&Value=' + (parseInt(minParam.value) * 60 + parseInt(secParam.value)) + '000';
            }
            if (scriptNameParam?.value) {
                request += '&Value=' + scriptNameParam.value;
            }
            if (outputParam?.value) {
                request += '&Value=' + outputParam.value;
            }
            container.querySelectorAll('.arg-param').forEach((arg) => {
                if (arg.value) {
                    request += `&${arg.getAttribute('data-key')}=${encodeURIComponent(arg.value)}`;
                }
            });
            customExecution(request);
            // A short flash confirms the click. The result shows in the logs and on the tiles.
            btn.classList.remove('fn-ran');
            void (btn as HTMLElement).offsetWidth;
            btn.classList.add('fn-ran');
        };
        // Enter in any field of a row runs that row's function.
        btn.parentElement!.querySelectorAll('input').forEach((field) =>
            field.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') (btn as HTMLElement).click();
            }),
        );
    });
    // A row without fields runs when clicked anywhere, not only on its small button.
    document.querySelectorAll<HTMLElement>('.fn-row-plain').forEach((row) =>
        row.addEventListener('click', (e) => {
            if (!(e.target as HTMLElement).closest('button')) {
                row.querySelector<HTMLElement>('.function-btn')!.click();
            }
        }),
    );
}
