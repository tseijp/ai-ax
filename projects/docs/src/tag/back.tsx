import Translate from '@docusaurus/Translate'
import { press } from '../press'

export const Back = () => (
        <button className="ax-back" type="button" onClick={press.unzoom}>
                <Translate id="ax.back">Back to normal size</Translate>
        </button>
)
