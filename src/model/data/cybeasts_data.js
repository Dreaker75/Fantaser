import { getElementDisplayName, replaceElementTemplates } from "../helpers/helpers.js";
import { ELEMENTS, CYBEAST_STAGES, CYBEASTS, ID_STRINGS, RESOURCES, TEMPLATE_STRINGS } from "./constants.js";

export class CybeastsData {
    #stageCost = {};

    constructor() {
        this.#stageCost[CYBEASTS.RAINBOW_DRAGON.ID] = [
            // Stage 1 (Unlock)
            [
                { RESOURCE: RESOURCES.MEGA_ENERGY.ID, BASE_AMOUNT: 1 },
                { RESOURCE: RESOURCES.RAINBOW_GEM.ID, BASE_AMOUNT: 5 },
            ],
            // Stage 2
            [
                { RESOURCE: RESOURCES.GIGA_ENERGY.ID, BASE_AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.QUARTZ.ID, BASE_AMOUNT: 1 },
                { RESOURCE: RESOURCES.RUBY.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.EMERALD.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.ZIRCON.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.TOPAZ.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.DIAMOND.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, BASE_AMOUNT: 5 },
            ],
            // Stage 3
            [
                { RESOURCE: RESOURCES.GIGA_ENERGY.ID, BASE_AMOUNT: 4 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.QUARTZ.ID, BASE_AMOUNT: 3 },
                { RESOURCE: RESOURCES.RUBY.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.EMERALD.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.ZIRCON.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.TOPAZ.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.DIAMOND.ID, BASE_AMOUNT: 10 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, BASE_AMOUNT: 10 },
            ],
            // Stage 4
            [
                { RESOURCE: RESOURCES.TERA_ENERGY.ID, BASE_AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.QUARTZ.ID, BASE_AMOUNT: 5 },
                { RESOURCE: RESOURCES.RUBY.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.EMERALD.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.ZIRCON.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.TOPAZ.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.DIAMOND.ID, BASE_AMOUNT: 15 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, BASE_AMOUNT: 15 },
            ],
            // Stage 5
            [
                { RESOURCE: RESOURCES.TERA_ENERGY.ID, BASE_AMOUNT: 4 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 20 },
                { RESOURCE: RESOURCES.QUARTZ.ID, BASE_AMOUNT: 7 },
                { RESOURCE: RESOURCES.RUBY.ID, BASE_AMOUNT: 25 },
                { RESOURCE: RESOURCES.SAPPHIRE.ID, BASE_AMOUNT: 25 },
                { RESOURCE: RESOURCES.EMERALD.ID, BASE_AMOUNT: 25 },
                { RESOURCE: RESOURCES.ZIRCON.ID, BASE_AMOUNT: 25 },
                { RESOURCE: RESOURCES.TOPAZ.ID, BASE_AMOUNT: 25 },
                { RESOURCE: RESOURCES.DIAMOND.ID, BASE_AMOUNT: 25 },
                { RESOURCE: RESOURCES.OBSIDIAN.ID, BASE_AMOUNT: 25 },
            ],
        ];

        this.#stageCost[ID_STRINGS.ELEMENTAL] = [
            // Stage 1 (Unlock)
            [
                { RESOURCE: RESOURCES.BYTE_ENERGY.ID, BASE_AMOUNT: 8 },
                { RESOURCE: TEMPLATE_STRINGS.TIER2, BASE_AMOUNT: 10 },
            ],
            // Stage 2
            [
                { RESOURCE: RESOURCES.KILO_ENERGY.ID, BASE_AMOUNT: 1 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 1 },
            ],
            // Stage 3
            [
                { RESOURCE: RESOURCES.KILO_ENERGY.ID, BASE_AMOUNT: 8 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 1 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 5 },
            ],
            // Stage 4
            [
                { RESOURCE: RESOURCES.MEGA_ENERGY.ID, BASE_AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 3 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 15 },
            ],
            // Stage 5
            [
                { RESOURCE: RESOURCES.GIGA_ENERGY.ID, BASE_AMOUNT: 1 },
                { RESOURCE: RESOURCES.DATA_BOOST.ID, BASE_AMOUNT: 5 },
                { RESOURCE: TEMPLATE_STRINGS.TIER4, BASE_AMOUNT: 25 },
            ],
        ];
    }

    /**
     * Get the requirements to reach the Cybeast's next Stage
     * @param {String} _cybeastId The ID of the Cybeast requested
     * @param {Number} _stage The Cybeast's Stage to check the requirements of
     * @returns null if _stage isn't a valid number, an empty object if the stage is already max, or an Array of requirement objects for the current Stage otherwise
     */
    getStageRequirements = (_cybeastId, _stage) => {
        // Stage is not a valid number
        if (_stage < 0 || _stage > CYBEAST_STAGES[_cybeastId].length) {
            return null;
        }

        // The Cybeast is already fully evolved
        if (_stage === CYBEAST_STAGES[_cybeastId].length) {
            return {};
        }

        // Grab the base requirements for next Stage
        let stageBaseReqs = CYBEAST_STAGES[_cybeastId][_stage];
        let normalizedStageReqs = {};

        // Handle each type of requirement accordingly

        ////////////////////////////////////////////
        // PLAYER_LEVEL requirement
        let currReqType = ID_STRINGS.PLAYER_LEVEL;

        if (stageBaseReqs[currReqType]) {
            normalizedStageReqs[currReqType] = {
                TYPE: currReqType,
                BASE_AMOUNT: stageBaseReqs[currReqType],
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
                BASE_AMOUNT: stageBaseReqs[currReqType],
                DISPLAY_NAME: getElementDisplayName(CYBEASTS[_cybeastId].ELEMENT) + " Rift Level",
            };
        }
        ////////////////////////////////////////////

        ////////////////////////////////////////////
        // CYBEAST_LEVEL requirement
        currReqType = ID_STRINGS.CYBEAST_LEVEL;

        if (stageBaseReqs[currReqType]) {
            normalizedStageReqs[currReqType] = {
                TYPE: currReqType,
                BASE_AMOUNT: stageBaseReqs[currReqType],
                DISPLAY_NAME: "Level",
            };
        }
        ////////////////////////////////////////////

        ////////////////////////////////////////////
        // ELEMENTAL_CYBEASTS_STAGE requirement
        currReqType = ID_STRINGS.ELEMENTAL_CYBEASTS_STAGE;

        if (stageBaseReqs[currReqType]) {
            // Loop through all the Cybeasts
            Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
                // If the current Cybeast is Rainbow Element, ignore it
                if (cybeast.ELEMENT !== ELEMENTS.RAINBOW.ID) {
                    normalizedStageReqs[cybeast.ID] = 
                    {
                        TYPE: ID_STRINGS.TARGET_CYBEAST_STAGE,
                        TARGET_CYBEAST: cybeast.ID,
                        DISPLAY_NAME: cybeast.DISPLAY_NAME + " Stage",
                        BASE_AMOUNT: stageBaseReqs[currReqType],
                    };
                }
            });
        }
        ////////////////////////////////////////////

        return normalizedStageReqs;
    }

    /**
     * Function to obtain the unlock or evolution requirements to reach the Cybeast's next Stage
     * @param {string} _cybeastId The ID of the Cybeast
     * @param {Number} _stage The current stage of the Cybeast
     * @returns The requirements to unlock or evolve the Cybeast
     */
    getStageUpgradeCosts = (_cybeastId, _stage) => {
        // The stage cannot be less than 0 (Stage 0 means it hasn't been unlocked yet)
        if (_stage < 0) {
            return null;
        }

        // We check the Rainbow Dragon first, since it's easier to handle
        if (CYBEASTS.RAINBOW_DRAGON.ID === _cybeastId) {
            // The stage cannot be higher than the amount of elements in the stage costs array
            if (this.#stageCost[_cybeastId].length < _stage) {
                return null;
            }

            // Return the cost
            return this.#stageCost[_cybeastId][_stage];
        }

        // The stage cannot be higher than the amount of elements in the stage costs array
        if (this.#stageCost[ID_STRINGS.ELEMENTAL].length < _stage) {
            return null;
        }

        return replaceElementTemplates(CYBEASTS[_cybeastId].ELEMENT, this.#stageCost[ID_STRINGS.ELEMENTAL][_stage]);
    }
}