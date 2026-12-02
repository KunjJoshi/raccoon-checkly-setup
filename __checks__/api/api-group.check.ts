import { CheckGroupV2, RetryStrategyBuilder } from "checkly/constructs";
import { raccoonEmail } from "../alert_channels.check";

export const apiGroup = new CheckGroupV2('user-api-checks', {
    name: 'User API Checks',
    activated: true,
    locations: ['us-east-1', 'eu-central-1'],
    alertChannels: [raccoonEmail],
    retryStrategy: RetryStrategyBuilder.linearStrategy({
        baseBackoffSeconds: 30,
        maxRetries: 2,
        sameRegion: false
    }),
})