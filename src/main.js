import { Controller } from "./controller/controller.js";
import { MENUS } from "./model/data/constants.js";

///////////////////////////////////////////////////
// Main Code

document.addEventListener("DOMContentLoaded", () => {
    // Create the controller
    let controller = new Controller();

    // Save-related buttons
    document.getElementById("delete-save-button").addEventListener("click", controller.handleDeleteSaveButton);

    document.getElementById("modal-confirmation-button").addEventListener("click", controller.handleConfirmationButton);

    document.getElementById("modal-cancel-button").addEventListener("click", controller.handleCancelButton);

    document.getElementById("export-save-button").addEventListener("click", controller.handleExportSave);
    document.getElementById("import-save-button").addEventListener("click", controller.handleImportSave);
    document.getElementById("file-upload-input").addEventListener("change", controller.handleImportSaveThroughInput);

    // Main menu buttons
    document.getElementById("rifts-menu-button").addEventListener("click", () => {
        controller.openNewMenu(MENUS.RIFTS);
    });

    document.getElementById("player-menu-button").addEventListener("click", () => {
        controller.openNewMenu(MENUS.PLAYER);
    });

    document.getElementById("craft-menu-button").addEventListener("click", () => {
        controller.openNewMenu(MENUS.CRAFT);
    });

    document.getElementById("cybeasts-menu-button").addEventListener("click", () => {
        controller.openNewMenu(MENUS.CYBEASTS);
    });

    // Clicking the button already displays the modal by itself. We add this event so it also automatically updates the display with correct values
    // NOTE: It's possible this may show incorrect values given certain circumstances until they are correctly updated, so a better way to do this would be ideal
    document.getElementById("player-level-up-info").querySelector("button[name='level-up-button']").addEventListener("click", controller.openPlayerLevelUpModal);

    // NOTE: By the time this is hit, the element should be created, since it happens in the controller's constructor
    // Assign the generate Tier1 Resource function to every Rift
    document.getElementById("resources-generation").querySelectorAll(".clickable").forEach(image => {
        // Assign the function that generates the resource
        image.addEventListener("click", controller.generateTier1Resource, false);
        // Store the parameters we need so the event can access them
        // Grab the parent element that has this Rift's associated Resource and assign it
        image.resourceClicked = image.closest(".resource-generation").dataset.resource;
    });

    document.getElementById("resources-generation").querySelectorAll("button[name='level-up-button']").forEach(button => {
        button.addEventListener("click", controller.openRiftLevelUpModal, false);
        button.resourceClicked = button.closest(".resource-generation").dataset.resource;
    });

    // Assign the Crafting behavior to the "Craft" buttons
    document.getElementById("crafting-list-div").querySelectorAll("button[name='craft-button']").forEach(button => {
        button.addEventListener("click", controller.handleCraftResource, false);
        button.resourceClicked = button.closest(".resource-craft-div").dataset.resource;
    });

    document.getElementById("cybeasts-list-div").querySelectorAll("button[name='evolve-button']").forEach(button => {
        button.addEventListener("click", controller.openCybeastStageUpgradeModal, false);
        button.cybeastClicked = button.closest(".cybeast-div").dataset.cybeast;
    });

    document.getElementById("cybeasts-list-div").querySelectorAll("button[name='feed-button']").forEach(button => {
        // Set up this button's behavior for its click, passing the tied in Cybeast and Resource
        controller.setUpFeedingCybeast(button, button.closest(".cybeast-div").dataset.cybeast, button.dataset.resource);
    });

    document.getElementById("modal-button-check-successful").addEventListener("click", controller.handleModalSuccessButton);
})