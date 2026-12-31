import { BASE_CYBEAST_BOOST, BASE_SYNERGY_BOOST, CAPACITY, ELEMENTS, MAX_PLAYER_LEVEL, PLAYER_LEVEL_UP_REQS, RESOURCES, RESOURCES_INFO } from "../data/constants.js";
import { Resource } from "../entities/resource.js";
import { getResourceInformation } from "../helpers/helpers.js";

export class PlayerManager {
    #level = 1;
    #resources = {};
    #synergyBoosts = {};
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
                this.#synergyBoosts[elementData.ID] = BASE_SYNERGY_BOOST;
                this.#elementBoosts[elementData.ID] = BASE_CYBEAST_BOOST;
            });

            this.#genericBoost = BASE_CYBEAST_BOOST;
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
    /**
     * Obtain the raw amount of the Resource the Player has stored
     * @param {String} resourceID the ID of the Resource to check
     * @returns 0 if the Resource was invalid, the amount of the Resource the Player has stored, without boosts, otherwise
     */
    getResourceRealAmount(resourceID) {
        if (this.#resources[resourceID] === undefined) {
            return 0;
        }
        
        return this.#resources[resourceID].getAmount();
    }
    /**
     * Obtain the amount of the Resource the Player has after applying Synergy and other Boosts
     * @param {String} resourceID the ID of the Resource to check
     * @returns 0 if the Resource was invalid, the amount of the Resource the Player has after boosts
     */
    getResourceEffectiveAmount(resourceID) {
        if (this.#resources[resourceID] === undefined) {
            return 0;
        }
        
        return Math.floor(this.#resources[resourceID].getAmount() * this.#synergyBoosts[getResourceInformation(resourceID, RESOURCES_INFO.ELEMENT)] / BASE_SYNERGY_BOOST);
    }

    getAllResourcesCapacities() {
        let capacities = {};
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            capacities[resource.ID] = this.#resources[resource.ID].getCapacity();
        });

        return capacities;
    }
    getSynergyBoosts() { return this.#synergyBoosts; }
    getSynergyBoost(elementID) {
        if (this.#synergyBoosts[elementID] === undefined) {
            return BASE_SYNERGY_BOOST;
        }

        return this.#synergyBoosts[elementID];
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

    /**
     * Sets the Synergy boost corresponding to the Element received to the amount specified
     * @param {String} elementID the ID of the Element whose boost is being modified
     * @param {Number} amount the new boost amount (in a 10:1 scale)
     * @returns false if there was no boost found for that element or the amount is lower than the base Synergy boost, true otherwise
     */
    setSynergyBoost = (elementID, amount) => {
        if (this.#synergyBoosts[elementID] === undefined || amount < BASE_SYNERGY_BOOST) {
            return false;
        }

        this.#synergyBoosts[elementID] = amount;

        return true;
    }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    /**
     * Adds the amount specified to the Resource passed in's storage
     * @param {String} resourceID the ID of the resource to add to
     * @param {Number} amount the amount of the Resource to add
     * @returns true if the resource storage is now full, false otherwise
     */
    increaseResourceAmount(resourceID, amount) {
        if (this.#resources[resourceID] === undefined || amount < 0) {
            return false;
        }

        let newAmount = amount;
        // TODO: Figure out if I want this to apply to Crafts as well
        if (getResourceInformation(resourceID, RESOURCES_INFO.TIER) === 1) {
            newAmount = amount * this.#synergyBoosts[getResourceInformation(resourceID, RESOURCES_INFO.ELEMENT)] / BASE_SYNERGY_BOOST;
        }
        
        return this.#resources[resourceID].increaseAmount(newAmount);
    }
    
    /**
     * Remove the specified amount of the Resource received, indicating whether the amount needs to be reduced according to the boost
     * @param {String} resourceID the ID of the Resource to remove
     * @param {Number} amount how much of that Resource to remove
     * @param {Boolean} reduceAmountByBoost whether the amount should be reduced by the Syngergy boost
     * @returns false if the Resource was invalid or the amount is below 0, true otherwise
     */
    removeResourceAmount = (resourceID, amount, reduceAmountByBoost) => {
        if (this.#resources[resourceID] === undefined || amount < 0) {
            return false;
        }

        this.#resources[resourceID].decreaseAmount(reduceAmountByBoost ? this.getAmountReducedByBoost(amount, getResourceInformation(resourceID, RESOURCES_INFO.ELEMENT)) : amount);

        return true;
    }
    
    isResourceFull(_resourceId) { return this.getResourceRealAmount(_resourceId) >= this.getResourceCapacity(_resourceId); }
    isResourceUnlocked(_resourceId) { return this.getResourceCapacity(_resourceId) > 0; }
    /**
     * Whether the Player has enough of the requested Resource to cover the amount needed, indicating whether the amount needs to be reduced according to the boost
     * @param {String} resourceID the ID of the Resource to check
     * @param {Number} amountNeeded how much of that Resource is necessary
     * @param {Boolean} reduceAmountByBoost whether the amount should be reduced by the Syngergy boost
     * @returns false if the Resource was invalid or the Resource has less than the required amount, true otherwise
     */
    hasEnoughResource = (resourceID, amountNeeded, reduceAmountByBoost) => {
        return this.getResourceRealAmount(resourceID) >= (reduceAmountByBoost ? this.getAmountReducedByBoost(amountNeeded, getResourceInformation(resourceID, RESOURCES_INFO.ELEMENT)) : amountNeeded);
    }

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
        Array.from(reqsInfo).forEach(requirement => {
            // Add the amount of this resource the Player currently has
            requirement.CURRENT_AMOUNT = this.getResourceRealAmount(requirement.RESOURCE);
            requirement.AMOUNT = this.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT));
            // Add whether the requirement is satisfied for this resource
            requirement.FULFILLED = requirement.CURRENT_AMOUNT >= requirement.AMOUNT;
            requirement.UNLOCKED = this.isResourceUnlocked(requirement.RESOURCE);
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
            this.#genericBoost = BASE_CYBEAST_BOOST + newBoostIncrease;
        } else {
            this.#elementBoosts[elementID] = BASE_CYBEAST_BOOST + newBoostIncrease;
        }

        // Update the Storage capacities for all affected Resources
        Array.from(Object.values(RESOURCES)).forEach(resourceData => {
            // If the Element updated was Rainbow, or the current Resource is of that Element
            if (elementID === ELEMENTS.RAINBOW.ID || elementID === resourceData.ELEMENT) {
                // Update the Storage for the Resource
                // NOTE: The Boost is stored in a 1000:1 scale to avoid floating point as much as possible. When applying boosts, the elemental boosts and the generic boost are multiplicative, so divide the final result by BASE_BOOST to the power of 2 to convert them into their true values
                this.#resources[resourceData.ID].setCapacity(Math.round(CAPACITY[resourceData.ID][this.#level - 1] * this.#elementBoosts[resourceData.ELEMENT] * this.#genericBoost / (BASE_CYBEAST_BOOST ** 2)));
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

    /**
     * Reduce the amount based on the Syngergy boost of the Element passed in, rounding up
     * @param {Number} amount the amount to reduce
     * @param {String} elementID the ID of the Element boost to use to reduce the amount
     * @returns -1 if there is no Synergy boost tied to the Element, the reduced amount otheriwse
     */
    getAmountReducedByBoost = (amount, elementID) => {
        if (this.#synergyBoosts[elementID] === undefined) {
            return -1;
        }

        return Math.ceil(amount * BASE_SYNERGY_BOOST / this.#synergyBoosts[elementID]);
    }
}