/// <reference path="./types.d.ts" />

function extractLeadingNumbers(input: string): string {
    const match = input.match(/^(Virtual - )?(\d+(?:_\d+)?)/);
    if (match) {
        return match[1] ? match[1] + match[2] : match[2];
    }
    return '';
}

function getError(type: string, msg: string): string {
    return `<div class="compare-item"><span class="text-error font-semibold">Error: ${type}.</span> ${msg}</div>`;
}

function getWarning(type: string, msg: string): string {
    return `<div class="compare-item"><span class="text-warning font-semibold">Warning: ${type}.</span> ${msg}</div>`;
}

function getCompareBoxName(num: number): string {
    const box = getBox(num);
    const name = box === null ? 'vMix instance' : getBoxName(box) || 'vMix instance';
    return `<span class="font-semibold text-info">${new Option(name).innerHTML}</span>`;
}

function similarTypes(type1: string, type2: string): boolean {
    const audioTypes = ['Audio', 'VideoCall'];
    if (audioTypes.includes(type1) && audioTypes.includes(type2)) {
        return true;
    }
    const videoTypes = ['Capture', 'SRT'];
    if (videoTypes.includes(type1) && videoTypes.includes(type2)) {
        return true;
    }
    return type1 === type2;
}

function compareSlaves() {
    const modal = document.getElementById('compare-modal') as HTMLDialogElement;
    const reportClassName = 'w-full max-w-none text-sm ';
    const compareReport = requireElementById('compare-report');
    modal.showModal();
    const infoMsg = `
      Click a vMix instance to set the selected vMix, then mark instances as Part of Group. The script will do the following:
       <ul>
         <li>Compare first group member's buss settings with others (<code>mute</code>, <code>sendToMaster</code>).</li>
         <li>Compare first group member's vMix Call settings with others
           (<code>callVideoSource</code>, <code>callAudioSource</code>).</li>
         <li>Compare selected vMix input <b>leading numbers</b> with group members.</li>
         <li>Compare selected vMix input <b>types</b> with group members.</li>
         <li>Compare selected vMix input <b>layers</b> with group members.</li>
         <li>Compare selected vMix input <b>duration</b> with group members.</li>
       </ul>

       The comparison will be done only for inputs with a <b>leading number</b> like <code>05</code>, <code>05_3</code>
       or <code>05_03</code>.`;
    const master = getMaster();
    if (master === null) {
        compareReport.className = reportClassName + 'prose';
        compareReport.innerHTML = infoMsg;
        return;
    }

    const targets = getGroupTargetNumbers();
    targets.unshift(master);
    const nums = removeDuplicates(targets);
    if (nums.length === 1) {
        compareReport.className = reportClassName + 'prose';
        compareReport.innerHTML = infoMsg;
        return;
    }

    const infos: VmixInfo[] = [];
    for (let i = 0; i < nums.length; i++) {
        const number = nums[i];
        const info = getVmixInfo(number)?.value;
        if (info === undefined || info === null) {
            compareReport.className = reportClassName;
            compareReport.innerHTML = `Could not fetch status for ${getCompareBoxName(number)}.`;
            return;
        }
        infos.push(info);
    }

    let innerHtml = '';
    let msg = '';
    const warnings: string[] = [];
    const errors: string[] = [];

    // check buses
    Object.entries(infos[1].audio).forEach(([k, v1]: [string, any]) => {
        for (let j = 2; j < infos.length; j++) {
            const v2 = infos[j].audio[k];
            const num2 = nums[j];
            const name2 = getCompareBoxName(num2);
            if (v2 === undefined) {
                errors.push(getError('missing bus', `Bus ${k} is disabled for ${name2}.`));
                continue;
            }

            if (v1.muted !== v2.muted) {
                msg = `Bus ${k} is ${v2.muted === 'True' ? '' : 'not '}muted for ${name2}.`;
                errors.push(getError('bus muted', msg));
            }
            if (v1.sendToMaster !== v2.sendToMaster) {
                msg = `Bus ${k} sendToMaster is ${v2.sendToMaster === 'True' ? '' : 'not '}enabled for ${name2}.`;
                errors.push(getError('bus sendToMaster', msg));
            }
        }
    });

    // check vMix call settings
    infos[1].inputs
        .filter((input: VmixInput) => input.type === 'VideoCall')
        .forEach((input1: VmixInput) => {
            for (let j = 2; j < infos.length; j++) {
                const input2 = infos[j].inputs[input1.number];
                const num2 = nums[j];
                const name2 = getCompareBoxName(num2);
                if (input2.type !== 'VideoCall') {
                    continue;
                }
                if (input1.callVideoSource !== input2.callVideoSource) {
                    msg = `VideoCall input #${input1.number} ${input1.title} video source is
                      "${input2.callVideoSource}" instead of "${input1.callVideoSource}" for ${name2}.`;
                    errors.push(getError('vMix call settings', msg));
                }
                if (input1.callAudioSource !== input2.callAudioSource) {
                    msg = `VideoCall input #${input1.number} ${input1.title} audio source is 
                      "${input2.callAudioSource}" instead of "${input1.callAudioSource}" for ${name2}.`;
                    errors.push(getError('vMix call settings', msg));
                }
            }
        });

    infos[0].inputs.forEach((input1: VmixInput, i: number) => {
        const leadNum1 = extractLeadingNumbers(input1.title);
        for (let j = 1; j < infos.length; j++) {
            const input2 = infos[j].inputs[i];
            const num2 = nums[j];
            const name2 = getCompareBoxName(num2);

            // check missing inputs
            if (input2 === undefined) {
                if (leadNum1 !== '') {
                    msg = `Input #${i} ${input1.title} is missing for ${name2}.`;
                    errors.push(getError('missing input', msg));
                }
                continue;
            }

            // check leading numbers (e.g. 05, 05_1)
            const leadNum2 = extractLeadingNumbers(input2.title);
            if (leadNum1 !== leadNum2) {
                msg = `Input #${i} ${input2.title} starts with "${leadNum2}" instead of "${leadNum1}" for ${name2}.`;
                errors.push(getError('order mismatch', msg));
            }

            if (leadNum1 === '') {
                continue;
            }

            // Handle vMix bug, it thinks m4a is video
            if (input1.title.endsWith('.m4a') && input1.type === 'Video') input1.type = 'AudioFile';
            if (input2.title.endsWith('.m4a') && input2.type === 'Video') input2.type = 'AudioFile';

            // check input types
            if (!similarTypes(input1.type, input2.type)) {
                msg = `Input #${i} ${input2.title} has type "${input2.type}" instead of "${input1.type}" for ${name2}.`;
                warnings.push(getWarning('type mismatch', msg));
            }

            // check layers
            input1.overlays.forEach((over1: VmixOverlay, k: number) => {
                const overInput1 = infos[0].inputs[over1.number];
                const overLeadNum = extractLeadingNumbers(overInput1.title);
                const over2 = input2.overlays[k];
                if (overLeadNum === '') {
                    return;
                } else if (over2 === undefined) {
                    msg = `Input #${i} ${input2.title} layer #${over1.index + 1} <${over1.number}>
                        is missing for ${name2}.`;
                    errors.push(getError('missing layer', msg));
                } else if (over1.index !== over2.index || over1.number !== over2.number) {
                    msg = `Input #${i} ${input2.title} layer #${over2.index + 1} <${over2.number}> 
                        do not match layer #${over1.index + 1} <${over1.number}>.`;
                    errors.push(getError('layer mismatch', msg));
                }
            });
            if (input1.overlays.length < input2.overlays.length) {
                msg = `Input #${i} ${input2.title} has ${input2.overlays.length} layer(s) instead of
                    ${input1.overlays.length} layer(s) for ${name2}.`;
                errors.push(getError('additional layers', msg));
            }

            // check input duration
            const dur1 = parseInt(input1.duration);
            const dur2 = parseInt(input2.duration);
            const durDiff = Math.round(Math.abs(dur1 - dur2) / 1000);
            if (
                ['AudioFile', 'Video'].includes(input1.type) &&
                ['AudioFile', 'Video'].includes(input2.type) &&
                durDiff >= 5
            ) {
                msg = `Input #${i} ${input2.title} duration is ${formatTimeMMSS(dur2)} is
                    ${dur2 > dur1 ? 'more' : 'less'} than ${formatTimeMMSS(dur1)} by ${durDiff}s for ${name2}.`;
                warnings.push(getWarning('type mismatch', msg));
            }
        }
    });

    if (errors.length > 0) {
        compareReport.className = reportClassName;
        innerHtml += errors.join('');
    } else if (warnings.length > 0) {
        compareReport.className = reportClassName;
    } else {
        compareReport.className = reportClassName;
        innerHtml += '<p>No differences found. All group members match.</p>';
    }
    if (errors.length > 0 && warnings.length > 0) {
        innerHtml += '<div class="divider"></div>';
    }
    innerHtml += warnings.join('');
    compareReport.innerHTML = innerHtml;
}
