<script setup lang="ts">
/** The shortcut list: opened with `?` or from the footer. */

import Dialog from '../Ui/Dialog.vue'
import Kbd from '../Ui/Kbd.vue'
import { useShell } from '../../composables/useShell'

import { useShopText } from '../../composables/useShopText'
import TEXTS_KOPF from '../../../texts/shop/kopf.json'

const tx = useShopText(TEXTS_KOPF)
const shell = useShell()
</script>

<template>
    <Dialog v-model:open="shell.helpOpen.value" :title="tx('kopf.tastenkuerzel')" :description="tx('kopf.die-kuerzel-gelten-ueberall-ausser')">
        <dl class="shortcuts">
            <dt><Kbd :keys="['/']" /></dt>
            <dd>{{ tx('kopf.suche-fokussieren') }}</dd>
            <dt><Kbd :keys="['K']" modifier /></dt>
            <dd>{{ tx('kopf.suche-und-befehle-oeffnen') }}</dd>
            <dt><Kbd :keys="['?']" /></dt>
            <dd>{{ tx('kopf.diese-liste') }}</dd>
            <dt><Kbd :keys="['Esc']" /></dt>
            <dd>{{ tx('kopf.dialog-oder-menue-schliessen') }}</dd>
            <dt><Kbd :keys="['↑', '↓']" /></dt>
            <dd>{{ tx('kopf.in-listen-bewegen') }}</dd>
            <dt><Kbd :keys="['↵']" /></dt>
            <dd>{{ tx('kopf.auswahl-oeffnen') }}</dd>
            <dt><Kbd :keys="['F8']" /></dt>
            <dd>{{ tx('kopf.letzte-meldung') }}</dd>
        </dl>
    </Dialog>
</template>

<style scoped>
.shortcuts {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--sp-12) var(--sp-16);
    align-items: center;
}

.shortcuts dt {
    display: flex;
    justify-content: flex-end;
}
</style>
