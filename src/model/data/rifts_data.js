import { getResourceInformation, replaceElementTemplates } from "../helpers/helpers.js";
import { ID_STRINGS, RESOURCES, RESOURCES_INFO, TEMPLATE_STRINGS } from "./constants.js";

export class RiftsData {
    levelUpRequirements = {};

    constructor() {
        // We store the level up requirements for all Rifts
        this.levelUpRequirements[RESOURCES.CLEAR_SHARD.ID] = [
            // Level 1
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 5}
            ],
            // Level 2
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 30}
            ],
            // Level 3
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 70}
            ],
            // Level 4
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 120}
            ],
            // Level 5
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 180}
            ],
            // Level 6
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 300}
            ],
            // Level 7
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 440}
            ],
            // Level 8
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 600}
            ],
            // Level 9
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 910}
            ],
            // Level 10
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 1260}
            ],
            // Level 11
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 1650}
            ],
            // Level 12
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 2080}
            ],
            // Level 13
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 2550}
            ],
            // Level 14
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 3240}
            ],
            // Level 15
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 3990}
            ],
            // Level 16
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 4800}
            ],
            // Level 17
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 5670}
            ],
            // Level 18
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 6600}
            ],
            // Level 19
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 7820}
            ],
            // Level 20
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 9120}
            ],
            // Level 21
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 10500}
            ],
            // Level 22
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 11960}
            ],
            // Level 23
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 13500}
            ],
            // Level 24
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 15400}
            ],
            // Level 25
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 17400}
            ],
            // Level 26
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 19500}
            ],
            // Level 27
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 21700}
            ],
            // Level 28
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 24480}
            ],
            // Level 29
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 27390}
            ],
            // Level 30
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 30430}
            ],
            // Level 31
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 33600}
            ],
            // Level 32
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 37440}
            ],
            // Level 33
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 41440}
            ],
            // Level 34
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 45600}
            ],
            // Level 35
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 50700}
            ],
            // Level 36
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 56000}
            ],
            // Level 37
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 61500}
            ],
            // Level 38
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 69300}
            ],
            // Level 39
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 77400}
            ],
            // Level 40
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 85800}
            ],
            // Level 41
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 94500}
            ],
            // Level 42
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 108100}
            ],
            // Level 43
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 122200}
            ],
            // Level 44
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 136800}
            ],
            // Level 45
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 151900}
            ],
            // Level 46
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 170000}
            ],
            // Level 47
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 188700}
            ],
            // Level 48
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 208000}
            ],
            // Level 49
            [
                {RESOURCE: RESOURCES.CLEAR_SHARD.ID, BASE_AMOUNT: 238500}
            ],
        ];

        this.levelUpRequirements[RESOURCES.BYTE_ENERGY.ID] = [
            // Level 1
            [
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 11},
            ],
            // Level 2
            [
                {RESOURCE: RESOURCES.KILO_ENERGY.ID, BASE_AMOUNT: 1},
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 24},
            ],
            // Level 3
            [
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 39},
            ],
            // Level 4
            [
                {RESOURCE: RESOURCES.MEGA_ENERGY.ID, BASE_AMOUNT: 1},
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 56},
            ],
            // Level 5
            [
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 75},
            ],
            // Level 6
            [
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 96},
            ],
            // Level 7
            [
                {RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 1},
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 119},
            ],
            // Level 8
            [
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 144},
            ],
            // Level 9
            [
                {RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 3},
                {RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 171},
            ],
        ];

        // The elemental Rifts all have the same requirements but with different Elements, so we store the requirements in a generic template format
        this.levelUpRequirements[ID_STRINGS.ELEMENTAL] = [
            // Level 1
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 10},
            ],
            // Level 2
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 22},
            ],
            // Level 3
            [
                {RESOURCE: RESOURCES.CLEAR_FRAGMENT.ID, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 48},
            ],
            // Level 4
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 78},
            ],
            // Level 5
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 126},
            ],
            // Level 6
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 3},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 180},
            ],
            // Level 7
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 256},
            ],
            // Level 8
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 5},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 340},
            ],
            // Level 9
            [
                {RESOURCE: RESOURCES.RAINBOW_FRAGMENT.ID, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 450},
            ],
            // Level 10
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 570},
            ],
            // Level 11
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 10},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 720},
            ],
            // Level 12
            [
                {RESOURCE: RESOURCES.CLEAR_FRAGMENT.ID, BASE_AMOUNT: 20},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 882},
            ],
            // Level 13
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 1078},
            ],
            // Level 14
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 1288},
            ],
            // Level 15
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 1536},
            ],
            // Level 16
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 2},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 1800},
            ],
            // Level 17
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 3},
                {RESOURCE: RESOURCES.CLEAR_FRAGMENT.ID, BASE_AMOUNT: 10},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 2106},
            ],
            // Level 18
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 2430},
            ],
            // Level 19
            [
                {RESOURCE: RESOURCES.RAINBOW_FRAGMENT.ID, BASE_AMOUNT: 3},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 2800},
            ],
            // Level 20
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 3190},
            ],
            // Level 21
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 50},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 3630},
            ],
            // Level 22
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 4092},
            ],
            // Level 23
            [
                {RESOURCE: RESOURCES.CLEAR_FRAGMENT.ID, BASE_AMOUNT: 250},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 4608},
            ],
            // Level 24
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 5148},
            ],
            // Level 25
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 5746},
            ],
            // Level 26
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 2},
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 100},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 6370},
            ],
            // Level 27
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 7056},
            ],
            // Level 28
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 3},
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 5},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 7770},
            ],
            // Level 29
            [
                {RESOURCE: RESOURCES.RAINBOW_GEM.ID, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 8550},
            ],
            // Level 30
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 9360},
            ],
            // Level 31
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 10},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 10240},
            ],
            // Level 32
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 5},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 11152},
            ],
            // Level 33
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 12138},
            ],
            // Level 34
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 10},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 13158},
            ],
            // Level 35
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 14256},
            ],
            // Level 36
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 20},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 15390},
            ],
            // Level 37
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 10},
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 20},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 16606},
            ],
            // Level 38
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 17860},
            ],
            // Level 39
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 19200},
                {RESOURCE: RESOURCES.RAINBOW_GEM.ID, BASE_AMOUNT: 3},
            ],
            // Level 40
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 20580},
            ],
            // Level 41
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 15},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 22050},
            ],
            // Level 42
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 25},
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 30},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 23562},
            ],
            // Level 43
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 25168},
            ],
            // Level 44
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 20},
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 25},
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 30},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 26818},
            ],
            // Level 45
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 28566},
            ],
            // Level 46
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 200},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 30360},
            ],
            // Level 47
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER3, BASE_AMOUNT: 100},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 32256},
            ],
            // Level 48
            [
                {RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 50},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 34200},
            ],
            // Level 49
            [
                {RESOURCE: RESOURCES.QUARTZ.ID, BASE_AMOUNT: 1},
                {RESOURCE: TEMPLATE_STRINGS.TIER1, BASE_AMOUNT: 36250},
            ],
        ];
    }

    /**
     * Function to obtain the level up requirements to reach the next Rift level
     * @param {Number} level The current level of the Rift
     * @param {string} resourceID The ID of the Rift's Resource
     * @returns The requirements to level up the Rift
     */
    getLevelUpRequirements = (level, resourceID) => {
        // The level cannot be less than 1
        if (level < 1) {
            return null;
        }

        // We check for Clear and Energy Rifts first, since they're easier to handle
        if (RESOURCES.CLEAR_SHARD.ID === resourceID || RESOURCES.BYTE_ENERGY.ID === resourceID) {
            // The level cannot be higher than the amount of elements in the level up array

            if (this.levelUpRequirements[resourceID].length < level) {
                return null;
            }

            return this.levelUpRequirements[resourceID][level - 1];
        }

        // The level cannot be higher than the amount of elements in the level up array
        if (this.levelUpRequirements[ID_STRINGS.ELEMENTAL].length < level) {
            return null;
        }

        return replaceElementTemplates(getResourceInformation(resourceID, RESOURCES_INFO.ELEMENT), this.levelUpRequirements[ID_STRINGS.ELEMENTAL][level - 1])
    }
}