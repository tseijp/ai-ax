import { service } from 'ai-ax/test'
import ai from '../src/prepare'
import { PartyServer } from '../src/server'

export const { world, sim } = service({ ai, Server: PartyServer })
