import { useEffect } from 'react'
import { Scope, fire } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ui-slide-executor-board-gesture'

type Props = Record<string, any>

export const Zoom = ({ children, style, ...rest }: Props) => {
        useEffect(() => (void fire(AREA, { type: 'lens', isRotated: true }), () => void fire(AREA, { type: 'lens', isRotated: false })), [])
        return (
                <div data-part="slide-zoom" data-zoom="" style={{ position: 'fixed', left: 0, top: 0, width: '100dvh', height: '100dvw', transformOrigin: 'top left', transform: 'rotate(90deg) translateY(-100%)', overflowY: 'auto', ...style }} {...rest}>
                        <Scope.Provider value={{ isRotated: true }}>{children}</Scope.Provider>
                </div>
        )
}
