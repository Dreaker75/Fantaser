import { BASE_BOOST, CAPACITY, ELEMENTS, MAX_PLAYER_LEVEL, PLAYER_LEVEL_UP_REQS, RESOURCES } from "../data/constants.js";
import { Resource } from "../entities/resource.js";

export class PlayerManager {
    #level = 1;
    #resources = {};
    #elementBoosts = {};
    // The Rainbow boost applies to every Element, not just Rainbow, so keep it as a separate variable as well (It's still stored on elementBoosts for consistency)
    #genericBoost;

    /**
     * @param {Number | null} playerLevel The saved player level, or null if no previous data exists
     */
    constructor(playerLevel) {
        // If a valid player level was received, set it as the Player's Level. Otherwise leave it as the default of 1
        if (playerLevel && playerLevel > 1 && playerLevel <= MAX_PLAYER_LEVEL) {
            this.#level = playerLevel;

            Array.from(Object.values(ELEMENTS)).forEach(elementData => {
                this.#elementBoosts[elementData.ID] = BASE_BOOST;
            });

            this.#genericBoost = BASE_BOOST;
        }

        Array.from(Object.values(RESOURCES)).forEach(resource => {
            this.#resources[resource.ID] = new Resource(resource.ID, CAPACITY[resource.ID][this.#level - 1]);
        });
    }

    ////////////////////////////////////////////////
    // ACCESSORS
    ////////////////////////////////////////////////
    getLevel() { return this.#level; }
    getResourceCapacity(_resourceId) { return this.#resources[_resourceId].getCapacity(); }
    getResourceAmount(_resourceId) { return this.#resources[_resourceId].getAmount(); }
    getAllResourcesCapacities() {
        let capacities = {};
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            capacities[resource.ID] = this.#resources[resource.ID].getCapacity();
        });

        return capacities;
    }

    /**
     * Obtain the Resource from the Element passed in which has the specified Tier (1 by default)
     * @param {String} _elementId The Element's ID
     * @param {Number} _tier The Tier of the desired Resource
     * @returns The ID of the Resource corresponding to that Element and Tier, or null if no Resource with those specifications was found
     */
    getResourceFromElement(_elementId, _tier = 1) {
        let resourceObtained = null;

        Array.from(Object.values(RESOURCES)).forEach(resource => {
            if (resource.ELEMENT === _elementId && resource.TIER === _tier) {
                resourceObtained = resource.ID;
            }
        });

        return resourceObtained;
    }

    ////////////////////////////////////////////////
    // MUTATORS
    ////////////////////////////////////////////////
    setResourceAmount = (resourceId, amount) => {
        if (!amount && amount < 0) {
            return;
        }

        this.#resources[resourceId].setAmount(amount);
    }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    increaseResourceAmount(_resourceId, amount) { return this.#resources[_resourceId].increaseAmount(amount); }
    removeResourceAmount(_resourceId, amount) { this.#resources[_resourceId].decreaseAmount(amount); }
    isResourceFull(_resourceId) { return this.getResourceAmount(_resourceId) >= this.getResourceCapacity(_resourceId); }
    isResourceUnlocked(_resourceId) { return this.getResourceCapacity(_resourceId) > 0; }

    /**
     * Obtain the requirements to level up the player
     * @returns an array of requirement Objects:
     *  - RESOURCE: String (ResourceID);
     *  - AMOUNT: Number (Amount Required);
     *  - CURRENT_AMOUNT: Number (Amount currently owned);
     *  - FULFILLED: Boolean (CURRENT_AMOUNT >= AMOUNT);
     */
    getNextLevelReqInfo() {
        // If the player is at max level (Or not at a valid range), return
        // TODO: Might be good to add different return values for different errors?
        if (this.#level >= MAX_PLAYER_LEVEL || this.#level <= 0) {
            return null;
        }

        // Obtain the requirements for the current level to level up from the Constants file
        let reqsInfo = structuredClone(PLAYER_LEVEL_UP_REQS[this.#level - 1]);

        // Add extra information to each requirement
        Array.from(reqsInfo).forEach(req => {
            // Add the amount of this resource the Player currently has
            req.CURRENT_AMOUNT = this.getResourceAmount(req.RESOURCE);
            // Add whether the requirement is satisfied for this resource
            req.FULFILLED = req.CURRENT_AMOUNT >= req.AMOUNT;
            req.UNLOCKED = this.isResourceUnlocked(req.RESOURCE);
        });

        return reqsInfo;
    }

    /**
     * Levels up the Player if they're not already Max Level
     */
    levelUp() {
        // If the player hasn't reached max level yet
        if (this.#level < MAX_PLAYER_LEVEL) {
            // Increase the level
            this.#level++;

            // Update each resource's capacity
            Array.from(Object.values(RESOURCES)).forEach(resource => {
                this.#resources[resource.ID].setCapacity(CAPACITY[resource.ID][this.#level - 1]);
            });
        }
    }

    /**
     * Update the Element's boost and its Storage
     * @param {String} elementID the ID of the Element to update the boost for
     * @param {Number} newBoostIncrease the new increase in boost (starting from BASE_BOOST)
     * @returns false if there is no boost assigned to that Element or the boost increase is invalid, true otherwise
     */
    updateElementalBoost(elementID, newBoostIncrease) {
        if (this.#elementBoosts[elementID] === undefined || isNaN(newBoostIncrease) || newBoostIncrease < 0) {
            return false;
        }

        // Rainbow boost increases everything, not just Rainbow
        if (elementID === ELEMENTS.RAINBOW.ID) {
            this.#genericBoost = BASE_BOOST + newBoostIncrease;
        } else {
            this.#elementBoosts[elementID] = BASE_BOOST + newBoostIncrease;
        }

        // Update the Storage capacities for all affected Resources
        Array.from(Object.values(RESOURCES)).forEach(resourceData => {
            // If the Element updated was Rainbow, or the current Resource is of that Element
            if (elementID === ELEMENTS.RAINBOW.ID || elementID === resourceData.ELEMENT) {
                // Update the Storage for the Resource
                // NOTE: The Boost is stored in a 1000:1 scale to avoid floating point as much as possible. When applying boosts, the elemental boosts and the generic boost are multiplicative, so divide the final result by BASE_BOOST to the power of 2 to convert them into their true values
                this.#resources[resourceData.ID].setCapacity(Math.round(CAPACITY[resourceData.ID][this.#level - 1] * this.#elementBoosts[resourceData.ELEMENT] * this.#genericBoost / (BASE_BOOST ** 2)));
            }
        });

        return true;
    }

    /**
     * Updates every Element's boost with the new ones passed in (Rainbow Element increases the generic boost instead)
     * @param {Object} newBoostsIncrease an object holding the boost increases for every Element
     * @returns false if there was an error updating any of the existing Element's boosts, true otherwise
     */
    updateElementalBoosts(newBoostsIncrease) {
        let finishedSuccessfully = true;

        Array.from(Object.values(ELEMENTS)).forEach(elementData => {
            // If this Element doesn't have an associated boost, ignore it
            if (newBoostsIncrease[elementData.ID] !== undefined) {
                // Update this Element's boost
                if (!this.updateElementalBoost(elementData.ID, newBoostsIncrease[elementData.ID])) {
                    // There was an error trying to update this Element's boost
                    // TODO: Currently this isn't handled in any way, figure out what to do with this information
                    // NOTE: The error doesn't keep track of what Elements produced an error, this might be relevant information to return
                    finishedSuccessfully = false;
                }
            }
        });

        return finishedSuccessfully;
    }
}