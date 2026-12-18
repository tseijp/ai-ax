import { INPUTS } from './const'

const OPTIONS = { capture: true, passive: true }

export const waitInput = (run: () => void) => {
        const stop = () => INPUTS.forEach((name) => removeEventListener(name, fire, OPTIONS))
        const fire = () => {
                stop()
                run()
        }
        INPUTS.forEach((name) => addEventListener(name, fire, OPTIONS))
        return stop
}
