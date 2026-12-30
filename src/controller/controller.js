import { MENUS, RESOURCES, MAX_NUM_ITEM_REQS, CRAFTS, CYBEASTS, ID_STRINGS, CYBEAST_EXP_FEEDBACK, DEFAULT_FEED_TIMEOUT, DEFAULT_FEED_AMOUNT, RESOURCES_INFO } from "../model/data/constants.js";
import { PlayerManager } from "../model/managers/player_manager.js";
import { View } from "../view/view.js";
import { RiftsManager } from "../model/managers/rifts_manager.js";
import { SaveManager } from "../model/managers/save_manajer.js";
import { CybeastsManager } from "../model/managers/cybeasts_manager.js";
import { getResourceInformation } from "../model/helpers/helpers.js";

export class Controller {
    #view;

    //#region Managers
    #saveManager;
    #playerManager;
    #riftsManager;
    #cybeastsManager;
    //#endregion

    //#region Generic elements
    #resourcesCheckModal;
    //#endregion

    //#region Template Elements
    // Template that holds the default display when showing a resource requirement (for Rift level up, player level up, etc.)
    #resourceRequirementTemplate;
    #genericRequirementTemplate;
    #elementStorageTemplate;
    #resourceStorageTemplate;
    #resourceDisplayTemplate;
    #resourceGenerationTemplate;
    #resourceCraftTemplate;
    #cybeastTemplate;
    #cybeastFeedButtonTemplate;
    //#endregion

    // Data Variables
    #currentMenu;
    // NOTE: This is not properly protected, as it doesn't check that the Rift currently opened lines up with this variable, if it's modified manually by the player
    #currentRiftSelected;
    // NOTE: Same issues with the above variable
    #selectedCybeast;
    // Boolean to know if the player is trying to delete their progress
    #isDeleteSaveModalOpen;

    // Events
    #stopFeedingEvent;

    constructor() {
        this.#isDeleteSaveModalOpen = false;
        this.#stopFeedingEvent = new CustomEvent("stopfeeding");

        this.#saveManager = new SaveManager();
        this.#playerManager = new PlayerManager(this.#saveManager.getSavedPlayerLevel());
        this.#riftsManager = new RiftsManager();
        this.#cybeastsManager = new CybeastsManager();

        // Loop each Cybeast to update Level, Stages and Experience amounts with their saved values, if they exist
        Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
            let stage = this.#saveManager.getSavedCybeastStage(cybeast.ID);
            let level = this.#saveManager.getSavedCybeastLevel(cybeast.ID);

            // If either of the values was valid
            if (stage !== null || level) {
                // Set the new values (Accounting for the second value possibly being default)
                this.#cybeastsManager.setCybeastValues(cybeast.ID, Math.max(stage, 0), Math.max(level, 1));
            }

            Array.from(Object.values(RESOURCES)).forEach(resource => {
                let exp = this.#saveManager.getSavedCybeastExperience(cybeast.ID, resource.ID);

                if (exp !== null) {
                    this.#cybeastsManager.setCybeastExp(cybeast.ID, resource.ID, exp);
                }
            });
        });

        // Update the Player Storage before loading the Resources, so it grabs the full amounts
        this.#playerManager.updateElementalBoosts(this.#cybeastsManager.getCybeastBoostsIncrease());

        // Loop each Resource to update Rift Levels and Resource amounts with their saved values, if they exist
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            let level = this.#saveManager.getSavedRiftLevel(resource.ID);

            // If the level obtained was different than 0 (0 is for locked rifts or Resources not tied to one)
            if (level) {
                this.#riftsManager.updateRiftLevel(resource.ID, level);
            }

            let amount = this.#saveManager.getSavedResourceAmount(resource.ID);
            // If the amount for this Resource is 0, there's no need to update it
            if (amount) {
                this.#playerManager.setResourceAmount(resource.ID, amount);
            }
        });

        this.#resourcesCheckModal = document.getElementById("resources-check-modal");

        this.#resourceRequirementTemplate = document.getElementById("resource-requirement-template");
        this.#genericRequirementTemplate = document.getElementById("generic-requirement-template");
        this.#elementStorageTemplate = document.getElementById("element-storage-template");
        this.#resourceStorageTemplate = document.getElementById("resource-storage-template");

        this.#currentMenu = MENUS.RIFTS;
        this.#currentRiftSelected = "";

        // Grab the resource templates
        this.#resourceDisplayTemplate = document.getElementById("resource-display-template");

        // Grab the divs where the resources' display and generation lie
        this.#resourceGenerationTemplate = document.getElementById("resource-generation-template");

        this.#resourceCraftTemplate = document.getElementById("resource-craft-template");

        this.#cybeastTemplate = document.getElementById("cybeast-template");
        this.#cybeastFeedButtonTemplate = document.getElementById("feed-button-template");

        this.#initializeResourceCheckModal();
        this.#initializePlayerMenu();
        this.#initializeRiftsMenu();
        this.#initializeCraftingMenu();
        this.#initializeCybeastsMenu();

        // Create the View
        this.#view = new View();

        this.#updateCraftingMenu();
        this.#updateCybeastsMenu();

        // Loop through every resource
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // If it's a Tier 1, update it's corresponding display
            // TODO: Will also have to update every other Resource's display if a display is added to Tier 2 and higher Resources
            if (resource.TIER == 1) {
                let amount = this.#playerManager.getResourceRealAmount(resource.ID);
                let unlocked = this.#playerManager.isResourceUnlocked(resource.ID)
                this.#view.initializeResource(resource.ID, unlocked, amount, this.#playerManager.isResourceFull(resource.ID));
                this.#view.updateRiftDisplay(resource.ID, this.#riftsManager.getRiftLevel(resource.ID), this.#riftsManager.getImageName(resource.ID), this.#riftsManager.getImageAlt(resource.ID), this.#riftsManager.isRiftMaxLevel(resource.ID), unlocked);
            }
        });

        // Update the storage and level up values on the Player menu
        this.#view.updatePlayerMenuDisplay(this.#playerManager.getAllResourcesCapacities(), this.#playerManager.getLevel(), this.#playerManager.getNextLevelReqInfo());
    }

    /**
     * Closes the current menu and opens the new one
     * - if the new menu is the same as the current menu, does nothing
     * @param {MENUS} newMenu A constant with the name of the new menu to open
     */
    openNewMenu = newMenu => {
        // We're already in the menu, we don't need to do anything.
        // NOTE: We could keep it for an easier way to refresh the page?
        if (newMenu === this.#currentMenu) {
            return;
        }

        // Close current menu
        this.#view.closeMainMenu(this.#currentMenu);

        // Update the current menu
        this.#currentMenu = newMenu;

        // Handle all menu updates before "loading" a menu
        switch (this.#currentMenu) {
            case MENUS.CRAFT:
                this.#updateCraftingMenu();
                break;
            case MENUS.CYBEASTS:
                this.#updateCybeastsMenu();
                break;
        }

        // Open the new menu
        this.#view.openMainMenu(this.#currentMenu);
    }

    /**
     * Updates the level up Player Modal
     */
    openPlayerLevelUpModal = () => {
        // Update the storage and level up values on the Player menu
        this.#view.updateLevelUpPlayerModal(this.#playerManager.getLevel(), this.#playerManager.getNextLevelReqInfo());

        this.#view.openPlayerLevelUpModal();
    }

    /**
     * Increases the Player's Resource corresponding to the Rift by an amount based on the Rift Level, if the Resource has been unlocked and it's not at capacity.
     * @param {*} event document Event to obtain the Rift's Resource
     */
    generateTier1Resource = event => {
        let resourceID = event.currentTarget.resourceClicked;

        // If the resource hasn't been unlocked yet OR it's currently at max capacity
        if (!this.#playerManager.isResourceUnlocked(resourceID) || this.#playerManager.isResourceFull(resourceID)) {
            // Don't increase it
            return;
        }

        // Doesn't need an if since it's checked above and it's no longer a button. Although, it will need to be an if again after we add some feedback for hovering or some visuals to indicate there's still Essence to be generated from the rift
        this.#playerManager.increaseResourceAmount(resourceID, this.#riftsManager.getRiftAmountGenerated(resourceID));

        // TODO: If the resource is at max capacity, will need to show the player some sort of feedback to let them know they can't gain any more until its storage is increased or it's spent somewhere

        let amount = this.#playerManager.getResourceRealAmount(resourceID);
        
        // Update the resource's display amount
        this.#view.updateResourceDisplay(resourceID, amount, this.#playerManager.isResourceFull(resourceID));

        // Update the saved data with the new resource amount
        // NOTE: Will have to make sure this (and all other instances) isn't too extreme, could save the information every 1 second or so.
        this.#saveManager.saveResourceAmount(resourceID, amount);
    }

    /**
     * Saves the Rift selected and updates the modal
     * @param {Event} event document Event to obtain the Rift's Resource
     */
    openRiftLevelUpModal = event => {
        // We save the Resource of the selected Rift so we can level it up later
        this.#currentRiftSelected = event.currentTarget.resourceClicked;

        this.#updateLevelUpRiftModal();

        this.#view.openLevelUpRiftModal();
    }

    /**
     * Checks that all requirements are fulfilled, crafts the Resource, and updates the Crafting Menu afterwards
     * @param {Event} event document Event to obtain the crafting receipe's Resource
     * @returns 
     */
    handleCraftResource = event => {
        let resourceCrafted = event.currentTarget.resourceClicked;
        
        // This Resource hasn't been unlocked yet, so it can't be crafted
        if (!this.#playerManager.isResourceUnlocked(resourceCrafted)) {
            return;
        }

        let reqsFulfilled = true;
        let craftingReqs = CRAFTS[resourceCrafted];
        
        // This isn't a craftable Resource
        if (!craftingReqs) {
            return;
        }
        
        // Make sure the Player has the resources necessary for this craft
        craftingReqs.forEach(requirement => {
            reqsFulfilled &= this.#playerManager.getResourceRealAmount(requirement.RESOURCE) >= this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT));
        });

        // The Player is lacking 1 or more resources, don't craft the item
        if (!reqsFulfilled) {
            return;
        }

        // If the Player has reached max capacity for the resource they're trying to craft, don't craft it
        if (this.#playerManager.isResourceFull(resourceCrafted)) {
            return;
        }

        // TODO: Play sound effect, show animation, etc. here

        // Remove the Resources spent on this craft from the Player's Storage
        craftingReqs.forEach(requirement => {
            this.#playerManager.removeResourceAmount(requirement.RESOURCE, this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT)));

            let newAmount = this.#playerManager.getResourceRealAmount(requirement.RESOURCE);

            // If this was a Tier 1 Resource
            // NOTE: If a display is added to other Resources in the future, this line will have to be changed
            if (getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.TIER) === 1) {
                // Refresh the Resource display so it shows the updated value
                this.#view.updateResourceDisplay(requirement.RESOURCE, newAmount, false);
            }

            // Update the saved data with the new resource amount
            this.#saveManager.saveResourceAmount(requirement.RESOURCE, newAmount);
        });

        // Add the Resource crafted to the Player's Storage
        // NOTE: For now each craft will only give 1 of the crafted item. Needs to be revisited if the player will be able to craft more than 1 at a time
        this.#playerManager.increaseResourceAmount(resourceCrafted, 1);

        // Refresh the Crafting Menu so the values update accordingly
        this.#updateCraftingMenu();

        // Update the saved data with the new resource amount
        this.#saveManager.saveResourceAmount(resourceCrafted, this.#playerManager.getResourceRealAmount(resourceCrafted));
    }

    /**
     * Checks that all requirements are fulfilled, updates the Cybeast Stage Upgrade Modal, and opens it afterwards
     * @param {Event} event document Event to obtain the selected Cybeast's Id
     * @returns 
     */
    openCybeastStageUpgradeModal = event => {
        this.#selectedCybeast = event.currentTarget.cybeastClicked;

        // We obtain the cost to Unlock or Evolve the selected Cybeast
        let nextStageRequirements = this.#cybeastsManager.getNextStageCost(this.#selectedCybeast);

        // There either was an error, or the Cybeast is fully evolved
        if (nextStageRequirements === null) {
            // Close the modal if it's open
            this.#view.closeCybeastStageUpgradeModal();
            // Ignore the rest of the code
            return;
        }

        // Loop through all the required Resources
        nextStageRequirements.forEach(requirement => {
            let currAmount = this.#playerManager.getResourceRealAmount(requirement.RESOURCE);
            // Save the player's current amount for this Resource
            requirement.CURRENT_AMOUNT = currAmount;
            requirement.AMOUNT = this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT));
            // Also save whether the requirement for this resource is fulfilled
            requirement.FULFILLED = currAmount >= requirement.AMOUNT;
            requirement.UNLOCKED = this.#playerManager.isResourceUnlocked(requirement.RESOURCE);
        });

        // Update the values of the Modal before showing it to the player
        this.#view.updateCybeastStageUpgradeModal(this.#selectedCybeast, this.#cybeastsManager.getCybeastStage(this.#selectedCybeast), nextStageRequirements);

        // Show the modal to the player
        this.#view.openCybeastStageUpgradeModal();
    }

    /**
     * Sets up the behavior for the Cybeast feeding, including the button's mousedown, mouseup and mouseout events
     * @param {HTMLButtonElement} button the Button that will feed the Cybeast
     * @param {String} cybeastId the Cybeast that will be fed
     * @param {String} resourceBeingFed the ID of the Resource to be fed to the Cybeast
     */
    setUpFeedingCybeast = (button, cybeastId, resourceBeingFed) => {
        // Store the controller in a specific variable so we can call it inside the addEventListener calls
        let _controller = this;

        // Boolean to know if the controller has issued a "Stop Feeding" command.
        let stopFeeding;
        let timeoutFunc;
        let timeoutInMs;
        let amountToFeed;

        /**
         * Resets the feeding values to their initial states
         */
        let clearFeedingValues = () => {
            stopFeeding = false;
            clearTimeout(timeoutFunc);
            timeoutFunc = null;
            timeoutInMs = DEFAULT_FEED_TIMEOUT;
            amountToFeed = DEFAULT_FEED_AMOUNT;
        }
        
        /**
         * Function that feeds the Cybeast every time it's called, handling timeouts and amount fed
         * @returns if the amount being fed is 0
         */
        let startFeedingCybeast = () => {
            // This value will be true only when called from an event outside this button's mouseup or mouseout. Don't execute this code anymore until it becomes false again
            if (stopFeeding) {
                return;
            }

            // If the function is trying to feed more Resources than the player has
            if (amountToFeed > this.#playerManager.getResourceEffectiveAmount(resourceBeingFed)) {
                // Set the amount to feed to the player's current amount
                amountToFeed = this.#playerManager.getResourceEffectiveAmount(resourceBeingFed);
            }

            // If the player doesn't have any more resources to feed the Cybeast
            if (amountToFeed === 0 || this.#cybeastsManager.getCybeastResourceExpLeft(cybeastId, resourceBeingFed) <= 0) {
                // Exit the function
                return;
            }

            // Call the feed function with the corresponding values
            this.#feedCybeast(cybeastId, resourceBeingFed, amountToFeed);

            // Start the next loop of the feeding function and store it to be able to clear it if necessary
            timeoutFunc = setTimeout(startFeedingCybeast, timeoutInMs);

            // Modify the timeout and amountToFeed so it starts off slow but increases in speed the longer the button is held down. Values are picked arbitrarily so it looks good.
            if (timeoutInMs === DEFAULT_FEED_TIMEOUT) {
                timeoutInMs = 10;
            }
            else if (timeoutInMs > 20) {
                timeoutInMs *= 0.5;
            } else if (timeoutInMs != 10) {
                timeoutInMs = 10;
            } else {
                amountToFeed++;
            }
        }

        // Set up the mousedown, mouseup and mouseout events
        button.addEventListener("mousedown", () => {
            // The player is trying to feed a new Resource to the Cybeast, set the needed variables to their default values
            clearFeedingValues();
            // When the button is pressed, start running the feeding behavior
            startFeedingCybeast();
        });

        button.addEventListener("mouseup", () => {
            // If there is no timeoutFunc stored, this button doesn't need to do anything on a mouseup event
            if (timeoutFunc === null) {
                return;
            }

            button.dispatchEvent(this.#stopFeedingEvent);
        });

        button.addEventListener("mouseout", () => {
            // If there is no timeoutFunc stored, this button doesn't need to do anything on a mouseout event
            if (timeoutFunc === null) {
                return;
            }

            button.dispatchEvent(this.#stopFeedingEvent);
        });

        // Event to handle the behaviors when the feeding stops. Needs to be an event because Controller needs to call this too, whenever the Player runs out of the Resource they were feeding and they're still holding down on the Button.
        button.addEventListener("stopfeeding", function () {
            // NOTE: This checks to see if there is an active function in this button. This works because only 1 button can be assigned a function at a time, but it might be best to receive a Resource to check too, for more security
            if (timeoutFunc === null) {
                return;
            }

            // In case this comes from outside the button, set to true so if it's still being held it doesn't continue to feed the Cybeast
            stopFeeding = true;

            // Stop the next function from running
            clearTimeout(timeoutFunc);

            // Set the function to null for easier handling
            timeoutFunc = null;

            // Reset the values to their defaults
            timeoutInMs = DEFAULT_FEED_TIMEOUT;
            amountToFeed = DEFAULT_FEED_AMOUNT;

            // Run any necessary code after the feeding has stopped
            _controller.#stopFeedingCybeast(cybeastId, resourceBeingFed);
        });
    }

    /**
     * Calls the appropriate function for the current menu
     */
    handleModalSuccessButton = () => {
        switch (this.#currentMenu) {
            case MENUS.PLAYER:
                this.#levelUpPlayer();
                break;
            case MENUS.RIFTS:
                this.#levelUpRift();
                break;
            case MENUS.CYBEASTS:
                this.#increaseCybeastStage();
                break;
            default:
                break;
        }
    }

    /**
     * Updates all the necessary values when opening the Delete Save modal
     * NOTE: Since this is done at the same time as opening the modal, if the computer is slow, then it's possible it shows the default values before they're updated
     */
    handleDeleteSaveButton = () => {
        this.#isDeleteSaveModalOpen = true;

        this.#view.updateInformationModal(
            "Delete Progress",
            "Are you sure you want to delete your progress up to this point? This cannot be undone!",
            "DELETE", "Cancel", true
        );
    }

    /**
     * Handles the corresponding behavior based on the message being shown to the player
     */
    handleConfirmationButton = () => {
        if (this.#isDeleteSaveModalOpen) {
            // Delete the player's save
            this.#saveManager.deleteSave();

            // Close the modal
            this.#closeInformationModal();
            
            // Update all the values (Easiest way to do this is with a page refresh)
            window.location.reload();
        }
    }

    /**
     * Calls the necessary functions for the modal to close correctly
     */
    handleCancelButton = () => {
        this.#closeInformationModal();
    }

    /**
     * Exports the save file as a JSON object in a text file
     * NOTE: Could look into exporting it as a binary file instead?
     */
    handleExportSave = () => {
        // Obtain the player data
        let saveData = this.#saveManager.exportSave();

        // Create object that can be saved to a file using the save data in JSON format
        let fileObject = new Blob([JSON.stringify(saveData, null, 2)], {
            type: "application/json",
        });

        // Check whether this browser supports opening a save file window
        if ("showSaveFilePicker" in window) {
            window.showSaveFilePicker()
            .then(newHandle => {
                return newHandle.createWritable();
            })
            .then(writableStream => {
                // Write the player data to the file specified by the user
                return writableStream.write(fileObject)
                .then(() => writableStream.close());
            })
            .catch(error => {
                if (error.name !== "AbortError") {
                    console.log("Error: " + error);
                }
            });
        // If the browser doesn't support the save file window (ie. FireFox), we use the workaround
        // NOTE: The following code will create a new file every time. If a file with the same name already exists, it will create a second one with a number at the end. Ex. "FantaserSave (1).txt"
        } else {
            // Create a temporary link element
            let element = document.createElement("a");
            // Set the name of the file
            element.setAttribute("download", "FantaserSave.txt")
            // When the link is pressed, it will save a new file using the file object created earlier
            element.setAttribute("href", URL.createObjectURL(fileObject));
            // Forceibly click the link so it executes the code above
            element.click();
            // Get rid of the temporary element
            // NOTE: Not sure if this line actually does anything. Check later.
            element.remove();
        }
    }

    /**
     * Imports and loads the save if the browser supports "showOpenFilePicker". Otherwise, it triggers the file input for the user to choose a file
     */
    handleImportSave = () => {
        // Check whether this browser supports opening an open file window
        if ("showOpenFilePicker" in window) {
            let filePickerOptions = {
            types: [
                    {
                        description: "Text",
                        accept: {
                            "text/plain": [".txt"],
                        },
                    },
                ],
                excludeAcceptAllOption: true,
                multiple: false,
            };

            window.showOpenFilePicker(filePickerOptions)
            .then(fileHandle => {
                // Grab the first file (even with the option "multiple" set to false, the file still comes inside an array)
                return fileHandle[0].getFile();
            })
            .then(fileObject => {
                // Extract the file's data
                return fileObject.text();
            })
            .then(fileData => {
                try {
                    this.#loadSave(fileData);
                } catch (error) {
                    // TODO: Show feedback to the user that the file wasn't correct
                    console.log("Error: This file was not a valid JSON.");
                }
            })
            .catch(error => {
                if (error.name !== "AbortError") {
                    console.log("Error: " + error);
                }
            })
        // The browser doesn't support showOpenFilePicker, trigger the file input
        } else {
            let fileUploadInput = document.getElementById("file-upload-input")
            
            if (fileUploadInput) {
                fileUploadInput.click();
            }
        }
    }

    /**
     * Loads the file when imported through the input file field
     * @param {Event} event The Event object of the input
     */
    handleImportSaveThroughInput = event => {
        // Obtain the file uploaded by the user
        const uploadedFile = event.target.files[0];

        // Extract the information inside the file
        uploadedFile.text()
        .then(fileData => {
            // Load the save, if correct
            this.#loadSave(fileData);
        })
        .catch(error => {
            console.log("Error: " + error);
        });
    }

    ////////////////////////////////////
    // HELPER FUNCTIONS
    ////////////////////////////////////
    #initializeResourceCheckModal = () => {
        // Obtain all necessary document elements
        let resourceCheckModalBody = this.#resourcesCheckModal.querySelector(".modal-body");

        // Initialize the Player Level Up conditions
        let currResourceReqDisplay;
        for (let i = 0; i < MAX_NUM_ITEM_REQS; i++) {
            // Clone a new requirement display
            currResourceReqDisplay = this.#resourceRequirementTemplate.content.cloneNode(true);

            // Add it to the player level up div before the last children (the Level Up button)
            resourceCheckModalBody.insertBefore(currResourceReqDisplay, resourceCheckModalBody.lastElementChild);
        }
    }

    #initializePlayerMenu = () => {
        // Element to append all the Resource storage displays to
        let storageDiv = document.getElementById("storage");

        let prevElement = "";
        let elementStorageResourcesDiv;

        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // If the current Resource has a different element than the previous resource
            if (prevElement !== resource.ELEMENT) {
                // Clone a new document fragment from the template. This fragment is cleared out when appending it to the document (below in storageDiv.appendChild)
                let templateFragment = this.#elementStorageTemplate.content.cloneNode(true);
                // Assign the data-element attribute with its Element ID so the view can find this element later
                templateFragment.querySelector(".element-capacity-div").dataset.element = resource.ELEMENT;
                // Save the div where the Resource Storages will be displayed
                elementStorageResourcesDiv = templateFragment.querySelector(".resources-div");
                // Update the last element
                prevElement = resource.ELEMENT;

                // Store the previous Resource before continuing
                storageDiv.appendChild(templateFragment);
            }

            // Clone a new element for the current Resource
            let resourceStorage = this.#resourceStorageTemplate.content.cloneNode(true);
            // Assing the resource ID so the view can find this element later
            resourceStorage.querySelector(".resource-capacity-div").dataset.resource = resource.ID;

            // Append the Resource Storage to the corresponding element
            elementStorageResourcesDiv.appendChild(resourceStorage);
        });
    }

    #initializeRiftsMenu = () => {
        // Obtain all necessary document elements
        let resourcesGenerationDiv = document.getElementById("resources-generation");
        let tier1ResourcesDisplay = document.getElementById("resources-display");

        // Loop through each resource
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // TODO: These are the rifts that are only visible in the main screen, and none of the sub menus. Might need to be changed when new menus are added
            // If it's a Tier 1 resource (Meaning, it can be obtained from a Rift)
            if (resource.TIER == 1) {
                // Create new elements based on the templats
                let newResource = this.#resourceDisplayTemplate.content.cloneNode(true);
                let newResourceGeneration = this.#resourceGenerationTemplate.content.cloneNode(true);

                // Set up the tier 1 resources
                // NOTE: Setting these here because it's only done once, but ideally view.js should do it?
                newResource.querySelector("img").src = "images/resources/" + resource.DISPLAY_NAME + " Icon.png";
                newResource.querySelector("img").alt = resource.DISPLAY_NAME + " Icon";

                // Add the element ID to the elements' data attribute
                newResource.querySelector(".resource-display").dataset.resource = resource.ID;
                newResourceGeneration.querySelector(".resource-generation").dataset.resource = resource.ID;

                // Add the resource elements to the document
                tier1ResourcesDisplay.appendChild(newResource);
                resourcesGenerationDiv.appendChild(newResourceGeneration);
            }
        });
    }

    #initializeCraftingMenu = () => {
        // Grab the div where the Craft receipes will be added
        let craftingListDiv = document.getElementById("crafting-list-div");
        
        // Loop through every Resource
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            // Grab the entry for the current Resource in the CRAFTS data
            let currResourceCraft = CRAFTS[resource.ID];

            // If the current Resource has a crafting receipe
            if (currResourceCraft) {
                // Clone the Craft receipe template
                let currCraftDiv = this.#resourceCraftTemplate.content.cloneNode(true);
                
                // Set the Resource associated with said receipe
                currCraftDiv.querySelector(".resource-craft-div").dataset.resource = resource.ID;

                // Grab the receipe's div that will hold the list of requirements
                let craftRequirementsDiv = currCraftDiv.querySelector(".craft-requirements-div");
                // Loop through all the requirements on the current receipe
                currResourceCraft.forEach(_ => {
                    // Create a new Resource requirement line from the template
                    let currReqDiv = this.#resourceRequirementTemplate.content.cloneNode(true);
                    // Add the line to the div holding the list of requirements
                    craftRequirementsDiv.appendChild(currReqDiv);
                });

                // Add the new receipe to the list of Craft receipes
                craftingListDiv.appendChild(currCraftDiv);
            }
        });
    }

    #updateCraftingMenu = () => {
        // Loop through every resource
        Array.from(Object.values(RESOURCES)).forEach(resource => {
            let craftReq = CRAFTS[resource.ID];
            // If the Resource has a Crafting receipe
            if (craftReq) {
                // Add the Current Amount, Fulfilled and Unlocked properties to every requirement for easier handling in the View
                craftReq.forEach(req => {
                    req.AMOUNT = this.#playerManager.getAmountReducedByBoost(req.BASE_AMOUNT, resource.ELEMENT);
                    // Get the real value of the Resource when applying the Synergy boost
                    req.CURRENT_AMOUNT = this.#playerManager.getResourceRealAmount(req.RESOURCE);
                    req.FULFILLED = req.AMOUNT <= req.CURRENT_AMOUNT;
                    req.UNLOCKED = this.#playerManager.isResourceUnlocked(req.RESOURCE);
                });

                // Update the view of the receipe
                this.#view.updateCraftingReceipe(resource.ID, this.#playerManager.getResourceRealAmount(resource.ID), craftReq, this.#playerManager.isResourceUnlocked(resource.ID), this.#playerManager.isResourceFull(resource.ID));
            }
        });
    }

    #initializeCybeastsMenu = () => {
        // Grab the div where the Cybeasts will be added
        let cybeastsListDiv = document.getElementById("cybeasts-list-div");

        Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
            // Clone a new Cybeast template
            let currCybeast = this.#cybeastTemplate.content.cloneNode(true);
            // Obtain the div where to add the Resource requirements for this Cybeast
            let currCybeastReqsDiv = currCybeast.querySelector(".stage-requirements-div");

            // Set the Cybeast's ID so the View can access it
            currCybeast.querySelector(".cybeast-div").dataset.cybeast = cybeast.ID;

            let currCybeastReqDisplay;
            for (let i = 0; i < MAX_NUM_ITEM_REQS; i++) {
                // Clone a new requirement display
                currCybeastReqDisplay = this.#genericRequirementTemplate.content.cloneNode(true);

                // Add it to the Cybeast's requirements div
                currCybeastReqsDiv.appendChild(currCybeastReqDisplay);
            }

            // Obtain the div where to add the buttons to feed this Cybeast
            let currCybeastFeedButtonsDiv = currCybeast.querySelector(".feed-buttons-div");
            // Obtain the Resources this Cybeast can be fed
            let feedResources = this.#cybeastsManager.getCybeastExpResources(cybeast.ID);

            feedResources.forEach(resource => {
                // Clone a new feed button
                let newFeedButton = this.#cybeastFeedButtonTemplate.content.cloneNode(true);
                
                // Set the Resource ID so the View can access it
                newFeedButton.querySelector("button[name='feed-button']").dataset.resource = resource;

                // Add it to the Cybeast's feed buttons div
                currCybeastFeedButtonsDiv.appendChild(newFeedButton);
            });

            // Add the new Cybeast created to the Cybeasts' div
            cybeastsListDiv.appendChild(currCybeast);
        });
    }

    #updateCybeastsMenu = () => {
        let nextStageReqs;

        Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
            // Obtain the requirements the Player needs to fulfill before they can attempt to Unlock or Evolve the Cybeast
            nextStageReqs = this.#cybeastsManager.getNextStageRequirements(cybeast.ID);

            // If the requirements were null, there either was an error or the Cybeast is already fully evolved
            if (nextStageReqs === null) {
                return;
            }

            // Loop through every requirement
            Array.from(Object.values(nextStageReqs)).forEach(req => {
                switch (req.TYPE) {
                    case ID_STRINGS.PLAYER_LEVEL:
                        // For the Player Level requirement, store the current Player's level
                        req.CURRENT_AMOUNT = this.#playerManager.getLevel();
                        break;
                    case ID_STRINGS.RIFT_LEVEL:
                        // For the Rift Level requirement, store the level of the Rift that aligns with the Cybeast's Element
                        req.CURRENT_AMOUNT = this.#riftsManager.getRiftLevel(this.#playerManager.getResourceFromElement(cybeast.ELEMENT));
                        break;
                    case ID_STRINGS.CYBEAST_LEVEL:
                        // For the Cybeast level requirement, store the Cybeast's level
                        req.CURRENT_AMOUNT = this.#cybeastsManager.getCybeastLevel(cybeast.ID);
                        break;
                    case ID_STRINGS.TARGET_CYBEAST_STAGE:
                        // For the Cybeast stage requirement, store the target Cybeast's stage
                        req.CURRENT_AMOUNT = this.#cybeastsManager.getCybeastStage(req.TARGET_CYBEAST);
                        break;
                    default:
                        break;
                }

                // Store whether this requirement was fulfilled
                req.FULFILLED = req.CURRENT_AMOUNT >= req.BASE_AMOUNT;
            });

            // Update the display information for this specific Cybeast
            this.#view.updateCybeastDisplay(cybeast.ID, this.#cybeastsManager.getCybeastLevel(cybeast.ID), this.#cybeastsManager.getCybeastMaxLevel(cybeast.ID), this.#cybeastsManager.getCybeastStage(cybeast.ID), this.#cybeastsManager.getCybeastMaxStage(cybeast.ID), this.#cybeastsManager.getCybeastImageName(cybeast.ID), this.#cybeastsManager.getCybeastImageAlt(cybeast.ID), nextStageReqs, this.#cybeastsManager.getCybeastExpLeft(cybeast.ID));
        });
    }

    /**
     * Updates the modal to display the requirements to level up the selected Rift
     */
    #updateLevelUpRiftModal = () => {
        let nextLevelRequirements = this.#riftsManager.getNextLevelRequirement(this.#currentRiftSelected);

        // There either was an error, or the Rift is max Level
        if (nextLevelRequirements === null) {
            // Close the modal if it's open
            this.#view.closeResourceCheckModal();
            // Ignore the rest of the code
            return;
        }

        // Loop through all the required Resources
        nextLevelRequirements.forEach(requirement => {
            // Update requirement.AMOUNT to take boosts into account
            // TODO: Add some sort of indication that it's boosted, like different color (clashes with fulfilled colors), bolded, etc
            requirement.AMOUNT = this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT));
            // Save the player's current amount for this Resource
            requirement.CURRENT_AMOUNT = this.#playerManager.getResourceRealAmount(requirement.RESOURCE);
            // Also save whether the requirement for this resource is fulfilled
            requirement.FULFILLED = requirement.CURRENT_AMOUNT >= requirement.AMOUNT;
            requirement.UNLOCKED = this.#playerManager.isResourceUnlocked(requirement.RESOURCE);
        });

        // Update the level up modal passing in the Element of the currently selected Rift, its level up requirements, and the amount of each resource the player currently has
        this.#view.updateLevelUpRiftModal(this.#currentRiftSelected, this.#riftsManager.getRiftLevel(this.#currentRiftSelected), nextLevelRequirements);
    }

    /**
     * Updates the Player's storage capacities and the corresponding menu's values
     * @param {String} cybeastID the ID of the Cybeast to update the boost of
     */
    #updateElementalBoosts = cybeastID => {
        // Tell the PlayerManager the boosts have changed
        this.#playerManager.updateElementalBoost(this.#cybeastsManager.getCybeastElement(cybeastID), this.#cybeastsManager.getCybeastBoostIncrease(cybeastID));

        // Update the values on the Player Menu to account for the new changes
        this.#view.updatePlayerMenuDisplay(this.#playerManager.getAllResourcesCapacities(), this.#playerManager.getLevel(), this.#playerManager.getNextLevelReqInfo());
    }

    /**
     * Checks if the level up requirements are fulfilled, levels up the player if they are, and updates the player menu accordingly
     */
    #levelUpPlayer = () => {
        let requirementFulfilled = true;

        // Obtain the next level requirements
        let requirements = this.#playerManager.getNextLevelReqInfo();

        // The player is currently at max level, return
        // NOTE: This should not be hit normally, as the level up button would be hidden if that's the case
        // NOTE: Might need to check requirements is a proper value and not undefined and so on?
        if (requirements === null) {
            return;
        }

        Array.from(requirements).forEach(req => {
            // If the requirement for the current resource hasn't been fulfilled, we set reqsFulfilled to false. Otherwise we leave it as is.
            // NOTE: This converts reqsFulfilled to a number! (0 or 1)
            requirementFulfilled &= req.FULFILLED;
        });

        // All requirements were fulfilled, level up the player
        if (requirementFulfilled) {
            // The main Resource the Energy Rift produces
            let energyRiftResource = RESOURCES.BYTE_ENERGY.ID;
            // Store whether the Energy Rift was already unlocked
            let wasEnergyRiftUnlocked = this.#playerManager.isResourceUnlocked(energyRiftResource);

            this.#playerManager.levelUp();

            // Save the new Player's level
            this.#saveManager.savePlayerLevel(this.#playerManager.getLevel());

            // If the Energy Rift is now unlocked
            if (!wasEnergyRiftUnlocked && this.#playerManager.isResourceUnlocked(energyRiftResource)) {
                // Update the Byte Energy's display
                this.#view.updateResourceDisplay(energyRiftResource, 0, false);

                // TODO: Play an animation that unlocks the Byte Energy display at the top of the screen

                // Update the Energy Rift values
                this.#view.updateRiftDisplay(energyRiftResource, 1, this.#riftsManager.getImageName(energyRiftResource), this.#riftsManager.getImageAlt(energyRiftResource), this.#riftsManager.isRiftMaxLevel(energyRiftResource));

                // Tell the view to update the visuals accordingly
                // TODO: This would need to be done in a way that the animation plays the next time the player goes to the Rifts menu, because at the moment they're in a different menu to really see it
                this.#view.unlockResource(energyRiftResource, getResourceInformation(energyRiftResource, RESOURCES_INFO.DISPLAY_NAME) + " Icon.png", getResourceInformation(energyRiftResource, RESOURCES_INFO.DISPLAY_NAME) + " Icon");
            }

            // Remove the appropiate resources from the Player's storage
            Array.from(requirements).forEach(requirement => {
                this.#playerManager.removeResourceAmount(requirement.RESOURCE, requirement.AMOUNT);

                let newAmount = this.#playerManager.getResourceRealAmount(requirement.RESOURCE);

                // If the Resource modified was a Tier 1 resource
                // TODO: Might have to come back and revise this if a display for a tier 2+ resource is added
                if (getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.TIER) === 1) {
                    // Update its display on the main page
                    this.#view.updateResourceDisplay(requirement.RESOURCE, newAmount, this.#playerManager.isResourceFull(requirement.RESOURCE));
                }
                
                // Update the saved data with the new resource amount
                this.#saveManager.saveResourceAmount(requirement.RESOURCE, newAmount);
            });
        }

        // Update the Player menu with the new values
        this.#view.updatePlayerMenuDisplay(this.#playerManager.getAllResourcesCapacities(), this.#playerManager.getLevel(), this.#playerManager.getNextLevelReqInfo());
    }

    /**
     * Levels up the currently selected Rift, handling the calls to the Model and View
     */
    #levelUpRift = () => {
        // Boolean to know whether the level up requirements have been fulfilled (true by default)
        let requirementFulfilled = true;

        // Obtain the level up requirements from the RiftsManager
        let nextLevelRequirements = this.#riftsManager.getNextLevelRequirement(this.#currentRiftSelected);

        // Either there was an error, or the Rift is max Level
        if (nextLevelRequirements === null) {
            // Close the modal
            this.#view.closeResourceCheckModal();
            // Ignore the rest of the code
            return;
        }

        // Loop through all the level requirements
        nextLevelRequirements.forEach(requirement => {
            // If the player doesn't have enough of the Resource
            if (this.#playerManager.getResourceRealAmount(requirement.RESOURCE) < this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT))) {
                // We update requirementFulfilled
                requirementFulfilled = false;
            }
        });

        // The player doesn't have enough resources to level up the Rift
        if (!requirementFulfilled) {
            // Close the modal
            this.#view.closeResourceCheckModal();
            // Don't level up the Rift (since the data was tampered with)
            return;
        }

        // Remove the required amount of resources from the Player's Storage
        nextLevelRequirements.forEach(requirement => {
            this.#playerManager.removeResourceAmount(requirement.RESOURCE, this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT)));

            let newAmount = this.#playerManager.getResourceRealAmount(requirement.RESOURCE);

            // If the resource was Tier 1
            if (getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.TIER) === 1) {
                // Update the display
                this.#view.updateResourceDisplay(requirement.RESOURCE, newAmount, this.#playerManager.isResourceFull(requirement.RESOURCE));
            }

            // Update the saved data with the new resource amount
            this.#saveManager.saveResourceAmount(requirement.RESOURCE, newAmount);
        });

        // TODO: Double check #currentRiftSelected lines up with the Rift currently open?

        // Tell the RiftsManager to increase the selected Rift's Level
        this.#riftsManager.levelUpRift(this.#currentRiftSelected);

        // Save the new Rift level
        this.#saveManager.saveRiftLevel(this.#currentRiftSelected, this.#riftsManager.getRiftLevel(this.#currentRiftSelected));

        this.#updateLevelUpRiftModal();

        this.#view.updateRiftDisplay(this.#currentRiftSelected, this.#riftsManager.getRiftLevel(this.#currentRiftSelected), this.#riftsManager.getImageName(this.#currentRiftSelected), this.#riftsManager.getImageAlt(this.#currentRiftSelected), this.#riftsManager.isRiftMaxLevel(this.#currentRiftSelected));
    }

    /**
     * Unlocks or Evolves the selected Cybeast, handling the calls to the Model and View
     */
    #increaseCybeastStage = () => {
        // Boolean to know whether the cost to increase the Stage has been fulfilled (true by default)
        let requirementFulfilled = true;

        // Obtain the level up requirements from the RiftsManager
        let stageIncreaseCost = this.#cybeastsManager.getNextStageCost(this.#selectedCybeast);

        // Either there was an error, or the Cybeast is max Stage
        if (stageIncreaseCost === null) {
            // Close the modal
            this.#view.closeResourceCheckModal();
            // Ignore the rest of the code
            return;
        }

        // Loop through all the Stage costs
        stageIncreaseCost.forEach(requirement => {
            requirement.AMOUNT = this.#playerManager.getAmountReducedByBoost(requirement.BASE_AMOUNT, getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.ELEMENT));
            // If the player doesn't have enough of the Resource
            if (this.#playerManager.getResourceRealAmount(requirement.RESOURCE) < requirement.AMOUNT) {
                // We update requirementFulfilled
                requirementFulfilled = false;
            }
        });

        // The player doesn't have enough resources to increase the Cybeast's Stage
        if (!requirementFulfilled) {
            // Close the modal
            this.#view.closeResourceCheckModal();
            // Don't increase the Cybeast's Stage (since the data was tampered with)
            return;
        }

        // TODO: Double check #selectedCybeast lines up with the Cybeast currently opened?
        // Tell the CybeastsManager to increase the selected Cybeast's Stage
        if (!this.#cybeastsManager.unlockEvolveCybeast(this.#selectedCybeast)) {
            // There was an error with the Cybeast ID when trying to increase its Stage
            return;
        }

        // Remove the required amount of resources from the Player's Storage
        stageIncreaseCost.forEach(requirement => {
            this.#playerManager.removeResourceAmount(requirement.RESOURCE, requirement.AMOUNT);

            let newAmount = this.#playerManager.getResourceRealAmount(requirement.RESOURCE);

            // If the resource was Tier 1
            if (getResourceInformation(requirement.RESOURCE, RESOURCES_INFO.TIER) === 1) {
                // Update the display
                this.#view.updateResourceDisplay(requirement.RESOURCE, newAmount, this.#playerManager.isResourceFull(requirement.RESOURCE));
            }

            // Update the saved data with the new resource amount
            this.#saveManager.saveResourceAmount(requirement.RESOURCE, newAmount);
        });

        // Save the new Cybeast's Stage
        this.#saveManager.saveCybeastStage(this.#selectedCybeast, this.#cybeastsManager.getCybeastStage(this.#selectedCybeast));

        // A Cybeast has been unlocked or evolved, update the boosts
        this.#updateElementalBoosts(this.#selectedCybeast);

        // The player will need to fulfill the next Stage's requirement before they can open the modal again, which may be possible, but closing it is safer. This also won't be done nearly as much as a Rift Level up, so it's no nearly as annoying.
        this.#view.closeResourceCheckModal();

        this.#updateCybeastsMenu();
    }

    /**
     * Feed the Cybeast the specified amount of the Resource and update values accordingly afterwards
     * @param {String} cybeastId the Cybeast being fed
     * @param {String} resourceId the Resource being fed to the Cybeast
     * @param {Number} resourceAmount how much of said Resource is being fed
     */
    #feedCybeast = (cybeastId, resourceId, resourceAmount) => {
        // If the Cybeast needs less exp than the amount of the Player is trying to use AND it's either the Cybeast's last level OR the Cybeast has more Resources to fill before levelling up, make sure the player only uses as much Resource as they have
        if (resourceAmount > this.#cybeastsManager.getCybeastResourceExpLeft(cybeastId, resourceId)) {
            // If the Cybeast is 1 level away from max level, the amount needs to be capped if it's too big regardless
            let capAmountToSpend = this.#cybeastsManager.getCybeastLevel(cybeastId) === this.#cybeastsManager.getCybeastMaxLevel(cybeastId) - 1;
            
            // If the Cybeast isn't 1 level away from max level, and has more than 1 Resource requirement
            if (!capAmountToSpend && this.#cybeastsManager.getCybeastExpResources(cybeastId).length > 1) {
                let resourcesToFeed = this.#cybeastsManager.getCybeastExpResources(cybeastId);
                
                Array.from(resourcesToFeed).forEach(resourceToFeed => {
                    // If any of the other Resources needs to be filled to level up, then don't feed more than the amount left for the current resource
                    if (resourceToFeed !== resourceId && this.#cybeastsManager.getCybeastResourceExpLeft(cybeastId, resourceToFeed) > 0) {
                        capAmountToSpend = true;
                    }
                });
            }
            
            if (capAmountToSpend) {
                // Only feed enough of the resource for the Cybeast to reach 0 experience needed
                resourceAmount = Math.min(resourceAmount, this.#cybeastsManager.getCybeastResourceExpLeft(cybeastId, resourceId));
            }
        }

        // Increase the Cybeast's experience for the specific Resource
        switch (this.#cybeastsManager.increaseCybeastExp(cybeastId, resourceId, resourceAmount)) {
            // After feeding the Cybeast the specified amount, it gained enough Experience to level up
            case CYBEAST_EXP_FEEDBACK.READY_TO_LEVEL_UP:
                // TODO: Play the Level Up animations and sound effects

                // Level up the current Cybeast
                if (!this.#cybeastsManager.levelUpCybeast(cybeastId)) {
                    // TODO: There was an error when trying to level up the Cybeast, handle it
                } else {
                    // A Cybeast has levelled up, update the boosts
                    this.#updateElementalBoosts(cybeastId);

                    // Save the new Cybeast level
                    this.#saveManager.saveCybeastLevel(cybeastId, this.#cybeastsManager.getCybeastLevel(cybeastId));

                    let expRequired = this.#cybeastsManager.getCybeastExpLeft(cybeastId);

                    // Save the new Cybeast's Experience requirements
                    Array.from(Object.keys(expRequired)).forEach(resource => {
                        this.#saveManager.saveCybeastExperience(cybeastId, resource, expRequired[resource]);
                    });
                }
                break;
            case CYBEAST_EXP_FEEDBACK.RESOURCE_MAXED:
                // TODO: Also lock the button if the player is out of that resource?

                // This Resource's experience has been maxed out on the current level, stop the feeding behavior
                document.dispatchEvent(this.#stopFeedingEvent);
                break;
        }

        // Update the display with the new values
        this.#updateCybeastsMenu();

        // Reduce the Player's Resource count by X
        this.#playerManager.removeResourceAmount(resourceId, this.#playerManager.getAmountReducedByBoost(resourceAmount, getResourceInformation(resourceId, RESOURCES_INFO.ELEMENT)));

        // Update the Resource display since the Cybeasts can be fed Tier 1 Resources
        this.#view.updateResourceDisplay(resourceId, this.#playerManager.getResourceRealAmount(resourceId), this.#playerManager.isResourceFull(resourceId));
    }

    /**
     * Save all the data involved in the feeding process
     * @param {String} cybeastId the ID of the Cybeast being fed
     * @param {String} resourceId the ID of the Resource being fed
     */
    #stopFeedingCybeast = (cybeastId, resourceId) => {
        // Save the new resource amount
        this.#saveManager.saveResourceAmount(resourceId, this.#playerManager.getResourceRealAmount(resourceId));

        // Obtain how much experience the Cybeast needs to reach the next level
        let experienceLeft = this.#cybeastsManager.getCybeastResourceExpLeft(cybeastId, resourceId);

        // If a valid value was returned, save it
        if (experienceLeft !== null) {
            this.#saveManager.saveCybeastExperience(cybeastId, resourceId, experienceLeft);
        }
    }

    #closeInformationModal = () => {
        if (this.#isDeleteSaveModalOpen) {
            // Player is no longer trying to delete their progress
            this.#isDeleteSaveModalOpen = false;
        }

        this.#view.closeInformationModal();
    }

    /**
     * Loads the saved data and refreshes the page if successful.
     * @param {String} fileData A string in JSON format containing the data of the file imported
     */
    #loadSave = fileData => {
        // Parse the data to a JSON object
        let saveData = JSON.parse(fileData);

        // Try to import the save received
        if (this.#saveManager.importSave(saveData)) {
            // Refresh the window to update the changes
            // NOTE: This is a hack to easily reapply everything, but ideally, it would be best to cleanly reapply every value to avoid said refresh
            window.location.reload();
        } else {
            // TODO: Need to give feedback to the player that the file selected was not valid
            console.log("Error: The file imported was not a Fantaser save file.")
        }
    }
}