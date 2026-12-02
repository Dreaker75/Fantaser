import { replaceElementTemplates } from "../helpers/helpers.js";
import { ELEMENTS, FAMILIAR_STAGES, FAMILIARS, ID_STRINGS, RESOURCES, TEMPLATE_STRINGS } from "./constants.js";

export class FamiliarsData {
    #stageCost = {};

    constructor() {
        this.#stageCost[FAMILIARS.RAINBOW_DRAGON.ID] = [
            // Stage 1 (Unlock)
            [
                { RESOURCE: RESOURCES.MEGA_ENERGY.ID, AMOUNT: 1 },
                { RESOURCE: RESOURCES.RAINBOW_GEM.ID, AMOUNT: 5 },
            ],
            // Stage 2
            [
                { RESOURCE: RESOURCES.GIGA_ENERGY.ID, AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.QUARTZ.ID, AMOUNT: 1 },
                { RESOURCE: RESOURCES.RUBY.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.EMERALD.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.ZIRCON.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.TOPAZ.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.DIAMOND.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, AMOUNT: 5 },
            ],
            // Stage 3
            [
                { RESOURCE: RESOURCES.GIGA_ENERGY.ID, AMOUNT: 4 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.QUARTZ.ID, AMOUNT: 3 },
                { RESOURCE: RESOURCES.RUBY.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.EMERALD.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.ZIRCON.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.TOPAZ.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.DIAMOND.ID, AMOUNT: 10 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, AMOUNT: 10 },
            ],
            // Stage 4
            [
                { RESOURCE: RESOURCES.TERA_ENERGY.ID, AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.QUARTZ.ID, AMOUNT: 5 },
                { RESOURCE: RESOURCES.RUBY.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.EMERALD.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.ZIRCON.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.TOPAZ.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.DIAMOND.ID, AMOUNT: 15 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, AMOUNT: 15 },
            ],
            // Stage 5
            [
                { RESOURCE: RESOURCES.TERA_ENERGY.ID, AMOUNT: 4 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 20 },
                { RESOURCE: RESOURCES.QUARTZ.ID, AMOUNT: 7 },
                { RESOURCE: RESOURCES.RUBY.ID, AMOUNT: 25 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, AMOUNT: 25 },
                { RESOURCE: RESOURCES.EMERALD.ID, AMOUNT: 25 },
                { RESOURCE: RESOURCES.ZIRCON.ID, AMOUNT: 25 },
                { RESOURCE: RESOURCES.TOPAZ.ID, AMOUNT: 25 },
                { RESOURCE: RESOURCES.DIAMOND.ID, AMOUNT: 25 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, AMOUNT: 25 },
            ],
        ];

        this.#stageCost[ID_STRINGS.ELEMENTAL] = [
            // Stage 1 (Unlock)
            [
                { RESOURCE: RESOURCES.BYTE_ENERGY.ID, AMOUNT: 8 },
                { RESOURCE: TEMPLATE_STRINGS.TIER2, AMOUNT: 10 },
            ],
            // Stage 2
            [
                { RESOURCE: RESOURCES.KILO_ENERGY.ID, AMOUNT: 1 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, AMOUNT: 1 },
            ],
            // Stage 3
            [
                { RESOURCE: RESOURCES.KILO_ENERGY.ID, AMOUNT: 8 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 1 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, AMOUNT: 5 },
            ],
            // Stage 4
            [
                { RESOURCE: RESOURCES.MEGA_ENERGY.ID, AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 3 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, AMOUNT: 15 },
            ],
            // Stage 5
            [
                { RESOURCE: RESOURCES.GIGA_ENERGY.ID, AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, AMOUNT: 5 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, AMOUNT: 25 },
            ],
        ];
    }

    /**
     * Get the requirements to reach the Familiar's next Stage
     * @param {String} _familiarId The ID of the Familiar requested
     * @param {Number} _stage The Familiar's Stage to check the requirements of
     * @returns null if _stage isn't a valid number or is already max, an Array of requirement objects for the current Stage otherwise
     */
    getStageRequirements = (_familiarId, _stage) => {
        // Stage is not a valid number or is already at max
        if (_stage < 0 || _stage >= FAMILIAR_STAGES[_familiarId].length) {
            return null;
        }

        // Grab the base requirements for next Stage
        let stageBaseReqs = FAMILIAR_STAGES[_familiarId][_stage];
        let normalizedStageReqs = {};

        // Handle each type of requirement accordingly

        ////////////////////////////////////////////
        // PLAYER_LEVEL requirement
        let currReqType = ID_STRINGS.PLAYER_LEVEL;

        if (stageBaseReqs[currReqType]) {
            normalizedStageReqs[currReqType] = {
                TYPE: currReqType,
                AMOUNT: stageBaseReqs[currReqType],
                DISPLAY_NAME: "Player Level",
            };
        }
        ////////////////////////////////////////////

        ////////////////////////////////////////////
        // RIFT_LEVEL requirement
        currReqType = ID_STRINGS.RIFT_LEVEL;

        if (stageBaseReqs[currReqType]) {
            normalizedStageReqs[currReqType] = {
                TYPE: currReqType,
                AMOUNT: stageBaseReqs[currReqType],
                DISPLAY_NAME: ELEMENTS[FAMILIARS[_familiarId].ELEMENT].DISPLAY_NAME + " Rift Level",
            };
        }
        ////////////////////////////////////////////

        ////////////////////////////////////////////
        // FAMILIAR_LEVEL requirement
        currReqType = ID_STRINGS.FAMILIAR_LEVEL;

        if (stageBaseReqs[currReqType]) {
            normalizedStageReqs[currReqType] = {
                TYPE: currReqType,
                AMOUNT: stageBaseReqs[currReqType],
                DISPLAY_NAME: "Level",
            };
        }
        ////////////////////////////////////////////

        ////////////////////////////////////////////
        // ELEMENTAL_FAMILIARS_STAGE requirement
        currReqType = ID_STRINGS.ELEMENTAL_FAMILIARS_STAGE;

        if (stageBaseReqs[currReqType]) {
            // Loop through all the Familiars
            Array.from(Object.values(FAMILIARS)).forEach(familiar => {
                // If the current Familiar is Rainbow Element, ignore it
                if (familiar.ELEMENT !== ELEMENTS.RAINBOW.ID) {
                    normalizedStageReqs[familiar.ID] = 
                    {
                        TYPE: ID_STRINGS.TARGET_FAMILIAR_STAGE,
                        TARGET_FAMILIAR: familiar.ID,
                        DISPLAY_NAME: familiar.DISPLAY_NAME + " Stage",
                        AMOUNT: stageBaseReqs[currReqType],
                    };
                }
            });
        }
        ////////////////////////////////////////////

        return normalizedStageReqs;
    }

    /**
     * Function to obtain the unlock or evolution requirements to reach the Familiar's next Stage
     * @param {string} _familiarId The ID of the Familiar
     * @param {Number} _stage The current stage of the Familiar
     * @returns The requirements to unlock or evolve the Familiar
     */
    getStageUpgradeCosts = (_familiarId, _stage) => {
        // The stage cannot be less than 0 (Stage 0 means it hasn't been unlocked yet)
        if (_stage < 0) {
            return null;
        }

        // We check the Rainbow Dragon first, since it's easier to handle
        if (FAMILIARS.RAINBOW_DRAGON.ID === _familiarId) {
            // The stage cannot be higher than the amount of elements in the stage costs array
            if (this.#stageCost[_familiarId].length < _stage) {
                return null;
            }

            // Return the cost
            return this.#stageCost[_familiarId][_stage - 1];
        }

        // The stage cannot be higher than the amount of elements in the stage costs array
        if (this.#stageCost[ID_STRINGS.ELEMENTAL].length < _stage) {
            return null;
        }

        return replaceElementTemplates(FAMILIARS[_familiarId].ELEMENT, this.#stageCost[ID_STRINGS.ELEMENTAL][_stage]);
    }
}