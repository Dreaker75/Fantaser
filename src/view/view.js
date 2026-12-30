import { MENUS, RESOURCES, CYBEASTS, ID_STRINGS, RESOURCES_INFO } from "../model/data/constants.js";
import { getElementDisplayName, getResourceInformation } from "../model/helpers/helpers.js";

export class View {
    // Collection of elements that display the current amount of each resource
    #tier1ResourceDisplays = {};
    #riftDisplays = {};
    #craftingReceipesDivs = {};
    #cybeastsDivs = {};

    // Menu elements
    #mainMenusDivs = {};

    // Information modal elements
    #informationModal;
    #informationModalTitle;
    #informationModalText;
    #informationModalConfirmButton;
    #informationModalCancelButton;

    // Resource check modal elements
    #resourceCheckModal;
    #resourceCheckModalTitle;
    #resourceCheckModalSuccessButton;
    #resourceCheckModalReqsList;
    #resourceCheckModalInstance;

    // Player level elements
    #buttonOpenPlayerLevelUpModal;
    #textPlayerLevel;

    // Storage elements
    // Stores the document element of each resource
    #elementStorageDisplays = {};
    #resourceStorageElements = {};

    constructor() {
        this.#mainMenusDivs[MENUS.RIFTS] = document.getElementById("rifts-menu");
        this.#mainMenusDivs[MENUS.PLAYER] = document.getElementById("player-menu");
        this.#mainMenusDivs[MENUS.CRAFT] = document.getElementById("craft-menu");
        this.#mainMenusDivs[MENUS.CYBEASTS] = document.getElementById("cybeasts-menu");

        this.#informationModal = document.getElementById("information-modal");
        this.#informationModalTitle = this.#informationModal.querySelector(".modal-title");
        this.#informationModalText = this.#informationModal.querySelector(".modal-main-text");
        this.#informationModalConfirmButton = this.#informationModal.querySelector("#modal-confirmation-button");
        this.#informationModalCancelButton = this.#informationModal.querySelector("#modal-cancel-button");
        
        this.#resourceCheckModal = document.getElementById("resources-check-modal");
        this.#resourceCheckModalTitle = this.#resourceCheckModal.querySelector(".modal-title");
        this.#resourceCheckModalSuccessButton = this.#resourceCheckModal.querySelector(".modal-body button");
        this.#resourceCheckModalReqsList = this.#resourceCheckModal.querySelectorAll(".resource-requirement-div");
        this.#resourceCheckModalInstance = bootstrap.Modal.getOrCreateInstance(this.#resourceCheckModal);

        // Grab each resource line to update them later
        this.#buttonOpenPlayerLevelUpModal = document.getElementById("player-level-up-info").querySelector("button[name=level-up-button]");
        this.#textPlayerLevel = document.getElementById("player-level-info").querySelector(".player-level");
        
        // Assign the Element Storage and Resource Storage divs
        document.querySelectorAll(".element-capacity-div").forEach(elementDiv => {
            // In each Element Storage, loop through all its Resources Storages
            elementDiv.querySelectorAll(".resource-capacity-div").forEach(resourceDiv => {
                // Store the Resource Storage div using the Resource ID saved in its data attribute as key
                this.#resourceStorageElements[resourceDiv.dataset.resource] = resourceDiv;
            });

            // Save the Element Storage div for future use as well
            this.#elementStorageDisplays[elementDiv.dataset.element] = elementDiv;
        });

        // Obtain the resource displays
        Array.from(document.querySelectorAll(".resource-display")).forEach(resourceDisplay => {
            // Grab the Resource ID from the element's data
            let resourceId = resourceDisplay.dataset.resource;
            // Save the resource in the dictionary
            this.#tier1ResourceDisplays[resourceId] = resourceDisplay;
        });

        // Obtain the resource generations (Rifts)
        Array.from(document.querySelectorAll(".resource-generation")).forEach(resourceGeneration => {
            // Grab the Resource ID from the element's data
            let resourceId = resourceGeneration.dataset.resource;
            // Save the resource in the dictionary
            this.#riftDisplays[resourceId] = resourceGeneration;
        });

        // Obtain all crafting receipes
        Array.from(document.querySelectorAll(".resource-craft-div")).forEach(craftingReceipe => {
            // Grab the Resource ID from the element's data
            let resourceId = craftingReceipe.dataset.resource;
            // Save the resource in the dictionary
            this.#craftingReceipesDivs[resourceId] = craftingReceipe;
        });

        // Obtain all Cybeasts' displays
        Array.from(document.querySelectorAll(".cybeast-div")).forEach(cybeastDiv => {
            // Grab the Cybeast's ID from the element's data
            let cybeastId = cybeastDiv.dataset.cybeast;
            // Store the div for future access
            this.#cybeastsDivs[cybeastId] = cybeastDiv;
        });
    }

    //#region Main menus
    openMainMenu(menuToOpen) {
        if (undefined !== this.#mainMenusDivs[menuToOpen]) {
            this.#mainMenusDivs[menuToOpen].style.display = "block";
        }
    }

    closeMainMenu(menuToClose) {
        if (undefined !== this.#mainMenusDivs[menuToClose]) {
            this.#mainMenusDivs[menuToClose].style.display = "none";
        }
    }
    //#endregion

    /**
     * Initializes a specific resource's display
     * @param {string} resourceId the resource's ID
     * @param {boolean} unlocked whether the resource has been unlocked
     * @param {Number} _newAmount amount to set the display to
     * @param {boolean} isFull whether the resource storage is currently full
     * @returns 
     */
    initializeResource(resourceId, unlocked, amount = 0, isFull = false) {
        // The resource hasn't been unlocked yet, show it locked
        if (!unlocked) {
            // TODO: Show the Locked icon on top of the resource icon, and maybe lock the rift as well (though still hide the name of the resources/rift)
            this.#tier1ResourceDisplays[resourceId].querySelector("span").textContent = "?";
            this.#tier1ResourceDisplays[resourceId].querySelector("img[name='resource-display-icon']").src = "images/resources/Unknown Resource Icon.png";
            this.#tier1ResourceDisplays[resourceId].querySelector("img[name='resource-display-icon']").alt = "Unknown Resource";

            this.#riftDisplays[resourceId].querySelector("h2").textContent = "???";
            this.#riftDisplays[resourceId].querySelector("img").src = "images/rifts/UnknownRift.png";
            this.#riftDisplays[resourceId].querySelector("img").alt = "Unknown Rift";
            this.#riftDisplays[resourceId].querySelector("button").setAttribute("disabled", "");
            return;
        } else {
            this.#riftDisplays[resourceId].querySelector("h2").textContent = getElementDisplayName(getResourceInformation(resourceId, RESOURCES_INFO.ELEMENT)) + " Rift";
            this.#riftDisplays[resourceId].querySelector("button").removeAttribute("disabled");
        }

        this.updateResourceDisplay(resourceId, amount, isFull);
    }

    /**
     * Updates the values of the Player menu
     * @param {Object} playerCapacities The current capacity for every Resource
     * @param {Number} playerLevel The current player level
     * @param {Object} levelUpReqs The requirements to level up the player
     */
    updatePlayerMenuDisplay(playerCapacities, playerLevel, levelUpReqs = null) {
        let currElement = "", elementUnlocked;

        // Update the player level in the menu
        this.#textPlayerLevel.textContent = playerLevel;

        // Update the Player Level Up Modal
        this.updateLevelUpPlayerModal(playerLevel, levelUpReqs);

        // TODO: This might be doing more manipulation than expected of a View, might have to rewrite it later
        // Loop through all the Resources
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // Obtain the current resource's display element
            let resourceStorage = this.#resourceStorageElements[resource.ID];
            let resourceCapacity = playerCapacities[resource.ID];
            
            // If the current Resource is a different Element than the previous one
            if (currElement === "" || currElement !== resource.ELEMENT) {
                currElement = resource.ELEMENT;
                elementUnlocked = resourceCapacity > 0;

                // Show the Element name if it's been unlocked. Otherwise, show "???"
                // TODO: This checks and sets the name every time, which isn't ideal since this only need to be called 3 times: On initial setup, after unlocking Energy and after unlocking Rainbow
                this.#elementStorageDisplays[resource.ELEMENT].querySelector(".element-name").textContent = elementUnlocked ? getElementDisplayName(resource.ELEMENT) : "???";
            }

            // Display the name of the Resource (or "???" if it hasn't been unlocked yet)
            resourceStorage.querySelector(".resource-name").textContent = resourceCapacity === 0 ? "???" : resource.DISPLAY_NAME;
            // Display the current capacity of the Resource
            resourceStorage.querySelector(".resource-max-amount").textContent = resourceCapacity;

        });
    }

    /**
     * Updates the values of the Player Level Up Modal
     * - If the levelUpReqs passed in is null, it hides the button to open the Level Up Modal instead
     * @param {Number} playerLevel The player's current level
     * @param {Object} levelUpReqs The requirements to level up the player
     */
    updateLevelUpPlayerModal(playerLevel, levelUpReqs) {
        // If the level up requirements are null, the player is already max level
        if (levelUpReqs === null) {
            // Close the Modal if it's opened, like when levelling to Max Level
            this.closeResourceCheckModal();
            // Hide the button
            this.#buttonOpenPlayerLevelUpModal.setAttribute("hidden", "");
            return;
        }

        this.#buttonOpenPlayerLevelUpModal.removeAttribute("hidden");

        // Update the modal with the appropriate information
        this.#updateModalResourceRequirements(levelUpReqs, this.#resourceCheckModalReqsList, "Level " + playerLevel, "Level Up");
    }

    openPlayerLevelUpModal() {
        this.#openResourceCheckModal();
    }

    /**
     * Updates a specific resource's display
     * @param {string} _resourceId the resource's ID
     * @param {Number} _newAmount amount to set the display to
     * @param {boolean} _isFull whether the resource storage has been filled
     * @returns 
     */
    updateResourceDisplay(_resourceId, _newAmount, _isFull = false) {
        if (_isFull) {
            // TODO: Change visual effect when resource is at max capacity (bolded, different color, etc)
        }

        this.#tier1ResourceDisplays[_resourceId].querySelector("[name='resource-display-value']").textContent = _newAmount;
    }

    /**
     * Updates the display of the specified Rift element
     * - Usually called after levelling up or unlocking a rift
     * @param {string} _resourceId ID of the Rift's Resource
     * @param {Number} _currLevel Rift's current level
     * @param {string} _riftImage Name of the Rift's image (Without path or extension)
     * @param {string} _riftImageAlt Alternate text to display for the Rift image
     * @param {boolean} _reachedMaxLevel Whether the Rift is at max level
     * @param {boolean} _unlocked Whether the rift is available
     */
    updateRiftDisplay(_resourceId, _currLevel, _riftImage, _riftImageAlt, _reachedMaxLevel = false, _unlocked = true) {
        // Only update the Rift if it is unlocked
        if (_unlocked) {
            this.#riftDisplays[_resourceId].querySelector(".rift-level").textContent = _currLevel;
            this.#riftDisplays[_resourceId].querySelector("img").src = "images/rifts/" + _riftImage + ".png";
            this.#riftDisplays[_resourceId].querySelector("img").alt = _riftImageAlt;

            // Hide or show the button depending on whether the Rift has reached max Level
            if (_reachedMaxLevel) {
                this.#riftDisplays[_resourceId].querySelector("button[name='level-up-button']").setAttribute("hidden", "");
            } else {
                this.#riftDisplays[_resourceId].querySelector("button[name='level-up-button']").removeAttribute("hidden")
            }
        }
    }

    /**
     * Updates the visual information on the crafting receipe using the information passed in
     * @param {String} resourceId The ID of the Resources obtained from the crafting
     * @param {Number} resourceCurrAmount How many of the Resource produced the Player currently has
     * @param {Array} craftReqs An array of objects for each of the crafting receipe's requirements
     * @param {Boolean} unlocked Whether the Resource produced by this receipe has been unlocked
     * @param {Boolean} storageFull Whether the player has run out of room for the Resource produced by this receipe
     */
    updateCraftingReceipe(resourceId, resourceCurrAmount, craftReqs, unlocked, storageFull) {
        // Obtain the Crafting receipe div for the specified Resource
        let currCraftReceipeDiv = this.#craftingReceipesDivs[resourceId];

        // If this Resource doesn't have a div, then there's no receipe for it
        if (!currCraftReceipeDiv) {
            return;
        }

        // Update the name of the Resource that will be crafted
        currCraftReceipeDiv.querySelector("h2[name='resource-name'").textContent = unlocked ? getResourceInformation(resourceId, RESOURCES_INFO.DISPLAY_NAME) : "???";

        // Update the current amount of the Resource being crafted
        // TODO: Will have to give feedback here if the storage is full
        currCraftReceipeDiv.querySelector("span[name='resource-amount-owned']").textContent = unlocked ? resourceCurrAmount : "-";

        // Update the image of the Resource being crafted
        currCraftReceipeDiv.querySelector("img").src = "images/resources/" + (unlocked ? getResourceInformation(resourceId, RESOURCES_INFO.DISPLAY_NAME) + " Icon.png" : "Unknown Resource Icon.png");
        currCraftReceipeDiv.querySelector("img").alt = unlocked ? getResourceInformation(resourceId, RESOURCES_INFO.DISPLAY_NAME) + " Icon" : "Unknown Resource Icon";

        // Obtain the divs to display the crafting requirements
        let craftReqDivs = currCraftReceipeDiv.querySelectorAll(".resource-requirement-div");
        // Obtain the crafting button
        let craftingButton = currCraftReceipeDiv.querySelector("button");

        // Update the values of the requirements
        this.#updateResourceRequirements(craftReqs, craftReqDivs, unlocked, craftingButton);

        // If this resource's storage is full, disable the button. No need to enable it if it's not full, as that would override the state the button comes in from updateResourceRequirements
        if (storageFull) {
            craftingButton.setAttribute("disabled", "");
        }
    }

    /**
     * Updates the Cybeast's display in the Cybeasts' Menu
     * @param {String} cybeastId 
     * @param {Number} cybeastLevel The level of the Cybeast
     * @param {Number} cybeastStage The stage of the Cybeast
     * @param {String} imageName The naming convention of the Cybeast's image's file name
     * @param {String} imageAlt The alternative text to be shown for the Cybeast's image
     * @param {Array} nextStageReqs An array of objects holding the requirements to unlock/evolve the Cybeast
     */
    updateCybeastDisplay(cybeastId, cybeastLevel, cybeastMaxLevel, cybeastStage, cybeastMaxStage, imageName, imageAlt, nextStageReqs, currExpRequired) {
        // Grab a reference to all the visual parts of the Cybeast that will be updated
        let cybeastDiv = this.#cybeastsDivs[cybeastId];
        let cybeastNameElement = cybeastDiv.querySelector("h2[name='cybeast-name']");
        let cybeastLevelElement = cybeastDiv.querySelector("[name='cybeast-level']");
        let cybeastStageElement = cybeastDiv.querySelector("[name='cybeast-stage']");
        let cybeastImageElement = cybeastDiv.querySelector("img");
        let unlockEvolveButton = cybeastDiv.querySelector("button[name='evolve-button']");
        let feedButtons = cybeastDiv.querySelectorAll("button[name='feed-button']");

        // If the Cybeast's Stage is bigger than 0, then it was unlocked; show all its information
        if (cybeastStage > 0) {
            cybeastNameElement.textContent = CYBEASTS[cybeastId].DISPLAY_NAME;
            cybeastLevelElement.textContent = "Level " + cybeastLevel;
            cybeastStageElement.textContent = "Stage " + cybeastStage;
            cybeastImageElement.src = "images/cybeasts/" + imageName + ".png";
            cybeastImageElement.alt = imageAlt;
            cybeastLevelElement.removeAttribute("hidden");
            cybeastStageElement.removeAttribute("hidden");
        // This Cybeast hasn't bee unlocked yet, hide all the information
        } else {
            cybeastNameElement.textContent = "???";
            cybeastLevelElement.textContent = "";
            cybeastStageElement.textContent = "";
            cybeastImageElement.src = "images/cybeasts/UnknownCybeast.png";
            cybeastImageElement.alt = "Unknown Cybeast Icon";
            cybeastLevelElement.setAttribute("hidden", "");
            cybeastStageElement.setAttribute("hidden", "");
        }

        // TODO: Add display for the experience

        // Hide the Evolve button if the Cybeast is already at the maximum Stage
        if (cybeastStage >= cybeastMaxStage) {
            unlockEvolveButton.setAttribute("hidden", "");
        } else {
            unlockEvolveButton.textContent = cybeastStage < 1 ? "Unlock" : "Evolve";
            unlockEvolveButton.removeAttribute("hidden");
        }

        Array.from(feedButtons).forEach(feedButton => {
            // Hide the Feed button if the Cybeast hasn't been unlocked or it's already at the maximum Level
            if (cybeastStage < 1 || cybeastLevel >= cybeastMaxLevel) {
                feedButton.setAttribute("hidden", "");
            // Show and activate the Feed button if the Cybeast still needs to be fed this Resource to level up
            } else if (currExpRequired[feedButton.dataset.resource] > 0) {
                feedButton.removeAttribute("hidden");
                feedButton.removeAttribute("disabled");
            // The Cybeast has already been fed enough of this Resource to level up, deactivate the Feed button until it does so
            } else {
                feedButton.setAttribute("disabled", "");
            }

            // Show the experience left for the specified Resource
            feedButton.textContent = "Feed " + getResourceInformation(feedButton.dataset.resource, RESOURCES_INFO.DISPLAY_NAME) + " - " + currExpRequired[feedButton.dataset.resource];
        });

        // Update the displays for the Unlock/Evolution, if they exist
        if (nextStageReqs) {
            let reqsFulfilled = true;
            let reqsDisplayDivs = cybeastDiv.querySelectorAll(".generic-requirement-div");
            // -1 so it becomes 0 if the Cybeast is already fully evolved
            let lastIndex = -1;

            Array.from(Object.values(nextStageReqs)).forEach((req, index) => {
                // Keep track of the last requirement display used
                lastIndex = index;
                // Grab the next display
                let currReqDiv = reqsDisplayDivs[index];

                // If the requirement asks for a Cybeast at a specific stage, only show its name if it's been unlocked
                currReqDiv.querySelector(".requirement-name").textContent = (req.TYPE === ID_STRINGS.TARGET_CYBEAST_STAGE && req.CURRENT_AMOUNT === 0 ? "??? Stage " : req.DISPLAY_NAME);
                currReqDiv.querySelector(".current-amount").textContent = req.CURRENT_AMOUNT;
                currReqDiv.querySelector(".requirement-threshold").textContent = req.BASE_AMOUNT;
                
                // Show whether the requirement has been fulfilled to the player
                currReqDiv.style.color = req.FULFILLED === true ? "green" : "red";
                currReqDiv.querySelector(".fulfilled-icon").textContent = req.FULFILLED === true ? "✅" : "❌";

                reqsFulfilled &= req.FULFILLED;

                // Show the requirement display
                currReqDiv.style.display = "block";
            });

            // Hide any leftover requirement displays
            while (++lastIndex < reqsDisplayDivs.length) {
                reqsDisplayDivs[lastIndex].style.display = "none";
            }

            // Enable or disable the Unlock/Evolve button based on whether all requirements were fulfilled
            if (reqsFulfilled) {
                unlockEvolveButton.removeAttribute("disabled");
            } else {
                unlockEvolveButton.setAttribute("disabled", "");
            }
        }
    }

    /**
     * Updates the visuals of the passed in Resource, both in the display bar at the top, and its related Rift
     * @param {String} resourceID The ID of the Resource being unlocked
     * @param {String} resourceImage The name of the file for this Resource's Icon
     * @param {String} resourceImageAlt The alternative text for this Resource's Icon image
     */
    unlockResource(resourceID, resourceImage, resourceImageAlt) {
        // TODO: Play an animation and remove the lock from the Resource Icon
        // TODO: Play an animation and unlock the Rift (Only applies to Tier 1 Resources)
        // TODO: Change the name of the Rift and activate the button (Only applies to Tier 1 Resources)
        if (getResourceInformation(resourceID, RESOURCES_INFO.TIER) === 1) {
            // Update the resource display at the top
            this.#tier1ResourceDisplays[resourceID].querySelector("img[name='resource-display-icon']").src = "images/resources/" + resourceImage;
            this.#tier1ResourceDisplays[resourceID].querySelector("img[name='resource-display-icon']").alt = resourceImageAlt;

            // Unlock the rift information
            this.#riftDisplays[resourceID].querySelector("h2").textContent = getResourceInformation(resourceID, RESOURCES_INFO.DISPLAY_NAME);
            // Activate the button to level up the Rift
            this.#riftDisplays[resourceID].querySelector("button[name='level-up-button']").removeAttribute("disabled");
        }
    }

    /**
     * Updates the display of the Rift's level up modal
     * @param {String} riftResource ID of the Rift's Resource
     * @param {Number} currLevel The Rift's current level
     * @param {Array} levelRequirements List of objects with the requirements to level up the Rift
     */
    updateLevelUpRiftModal(riftResource, currLevel, levelRequirements) {
        // If the level up requirements are null, don't open the menu and disable the Rift's Level Up button
        if (levelRequirements === null) {
            // Hide the button
            this.#riftDisplays[riftResource].querySelector("button[name='level-up-button']").setAttribute("disabled", "");
            return;
        }

        this.#riftDisplays[riftResource].querySelector("button[name='level-up-button']").removeAttribute("disabled");

        // Update the modal with the appropriate information
        this.#updateModalResourceRequirements(levelRequirements, this.#resourceCheckModalReqsList, getElementDisplayName(getResourceInformation(riftResource, RESOURCES_INFO.ELEMENT)) + " Rift - Level " + currLevel, "Level Up");
    }

    openLevelUpRiftModal() {
        this.#openResourceCheckModal();
    }

    /**
     * Updates the display of the Rift's level up modal
     * @param {String} _cybeastId ID of the Cybeast
     * @param {Number} _currStage The Cybeast's current stage
     * @param {Array} levelRequirements List of objects with the requirements to level up the Rift
     */
    updateCybeastStageUpgradeModal(_cybeastId, _currStage, levelRequirements) {
        // If the level up requirements are null, don't open the menu and disable the Cybeast Unlock/Evolve button
        if (levelRequirements === null) {
            // Hide the button
            this.#cybeastsDivs[_cybeastId].querySelector("button[name='evolve-button']").setAttribute("disabled", "");
            return;
        }

        this.#cybeastsDivs[_cybeastId].querySelector("button[name='evolve-button']").removeAttribute("disabled");

        // Update the modal with the appropriate information
        this.#updateModalResourceRequirements(levelRequirements, this.#resourceCheckModalReqsList, (_currStage === 0 ? "Unknown Egg" :CYBEASTS[_cybeastId].DISPLAY_NAME + " - Stage " + _currStage), _currStage === 0 ? "Unlock" : "Evolve");
    }

    openCybeastStageUpgradeModal() {
        this.#openResourceCheckModal();
    }

    closeCybeastStageUpgradeModal() {
        this.closeResourceCheckModal();
    }

    closeResourceCheckModal() {
        // Get the Bootstrap modal element and hide it
        this.#resourceCheckModalInstance.hide();
    }

    /**
     * Updates the information modal's values. If the modal is showing a dangerous action, it also styles it appropriately
     * @param {String} title The title of the modal
     * @param {String} mainText The body of the modal
     * @param {String} confirmationButtonText The text of the confirmation button
     * @param {String} cancelButtonText The text of the cancel button
     * @param {boolean} isDangerous Whether this is a dangerous action
     */
    updateInformationModal(title, mainText, confirmationButtonText, cancelButtonText, isDangerous = false) {
        // Set the modal's texts
        this.#informationModalTitle.textContent = title;
        this.#informationModalText.textContent = mainText;
        this.#informationModalConfirmButton.textContent = confirmationButtonText;
        this.#informationModalCancelButton.textContent = cancelButtonText;

        // We give the success button the danger class, since this is a dangerous action. This class needs to be removed when the modal is closed
        if (isDangerous) {
            this.#informationModalConfirmButton.classList.add("btn-danger");
        }
    }

    closeInformationModal() {
        // The btn-danger class needs to be removed from the success button for later messages
        this.#informationModalConfirmButton.classList.remove("btn-danger");

        bootstrap.Modal.getInstance(this.#informationModal).hide();
    }

    ////////////////////////////////////
    // HELPER FUNCTIONS
    ////////////////////////////////////
    #openResourceCheckModal() {
        this.#resourceCheckModalInstance.show();
    }

    /**
     * Fills out the modal information with the resources and amounts required to level up
     * @param {Array} levelRequirements The resources and amounts required to level up the desired thing
     * @param {Array} reqsDisplayArray The array of divs used to display each resource
     * @param {String} modalTitle The text to display on the Modal's Title
     * @param {String} successButtonText The text to display on the Modal's success Button
     */
    #updateModalResourceRequirements(levelRequirements, reqsDisplayArray, modalTitle, successButtonText) {
        // Update the Modal's title
        this.#resourceCheckModalTitle.textContent = modalTitle;

        // Update the button's text
        this.#resourceCheckModalSuccessButton.textContent = successButtonText;

        // Update the values of the requirements
        this.#updateResourceRequirements(levelRequirements, reqsDisplayArray, true, this.#resourceCheckModalSuccessButton);
    }

    /**
     * Helper function to display Resource requirements in a passed in list of divs
     * @param {Array} requirements An array of objects with the requirements to display in the modal
     * @param {Array} reqsDisplayArray An array holding the divs where the requirements are displayed
     * @param {Boolean} showRequirements Whether the requirements should be shown as is, or hidden
     * @param {DocumentElement} successButton The button corresponding to the action that should happen when all requirements are fulfilled, if applicable
     */
    #updateResourceRequirements(requirements, reqsDisplayArray, showRequirements = true, successButton = null) {
        // Whether the player has enough resources for this upgrade. True by default, will be set to false if any resource requirement isn't met
        let reqsFulfilled = true;
        // Index to keep track of the current line so we can hide any unused ones
        let lastIndex = -1;
        
        // Loop through all the requirements
        requirements.forEach((requirement, index) => {
            lastIndex = index;
            // Obtain the `index` line that displays the resource information
            let currReqDiv = reqsDisplayArray[index];
            let resourceUnlocked = showRequirements && requirement.UNLOCKED;
            
            // Update the resource's name
            currReqDiv.querySelector(".resource-name").textContent = resourceUnlocked ? requirement.RESOURCE : "???";

            // Update the resource's current amount
            currReqDiv.querySelector(".resource-amount").textContent = resourceUnlocked ? requirement.CURRENT_AMOUNT : "???";
            
            // Update the Resource's image (This takes care of resources unlocking automatically, although it may happen more than necessary)
            currReqDiv.querySelector("img").src = "images/resources/" + (resourceUnlocked ? getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.DISPLAY_NAME) + " Icon.png" : "Unknown Resource Icon.png");
            currReqDiv.querySelector("img").alt = resourceUnlocked ? getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.DISPLAY_NAME) + " Icon" : "Unknown Resource Icon";
            
            // Update the resource's required amount
            currReqDiv.querySelector(".resource-amount-required").textContent = resourceUnlocked ? requirement.AMOUNT : "???";

            // Color the line red or green based on whether the requirement has been fulfilled
            currReqDiv.style.color = resourceUnlocked && requirement.FULFILLED === true ? "green" : "red";

            // Also add a checkmark or an X to the line using the same check
            currReqDiv.querySelector(".fulfilled-icon").textContent = resourceUnlocked && requirement.FULFILLED === true ? "✅" : "❌";

            // If the requirement for the current resource hasn't been fulfilled, we set reqsFulfilled to false. Otherwise we leave it as is.
            // NOTE: This converts reqsFulfilled to a number! (0 or 1)
            reqsFulfilled &= requirement.FULFILLED;

            // Need to make this visible again since the requirements in the Modal are hidden when not necessary
            // NOTE: If the modal no longer uses block style, this will need to be updated
            currReqDiv.style.display = "block";
        });

        // Hide any resource lines leftover (Modal has a set number of lines)
        while (++lastIndex < reqsDisplayArray.length) {
            reqsDisplayArray[lastIndex].style.display = "none";            
        }
        
        // If there is a button tied to these requirements
        if (successButton !== null) {
            // Enable or disable it based on whether all requirements were fulfilled
            if (showRequirements && reqsFulfilled) {
                successButton.removeAttribute("disabled");
            } else {
                successButton.setAttribute("disabled", "");
            }
        }
    }
}