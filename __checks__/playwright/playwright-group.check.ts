import { Check, CheckGroupV2, Frequency } from "checkly/constructs";
import { raccoonEmail } from "../alert_channels.check";

export const playwrightGroup = new CheckGroupV2('playwright-group', {
    name: "Playwright Group Checks",
    activated: true,
    locations: ['us-east-1', 'eu-central-1'],
    alertChannels:[raccoonEmail],
    browserChecks: {
        testMatch: './*.spec.ts',
        frequency: Frequency.EVERY_2H,
    },
})
