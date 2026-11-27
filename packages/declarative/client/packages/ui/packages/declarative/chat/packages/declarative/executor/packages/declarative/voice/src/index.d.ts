export declare const createVoice: () => {
    listen(isOn: boolean): void;
    speak(parts: [text: string, lang: string][]): void;
    rest(): void;
    hush(): void;
};
