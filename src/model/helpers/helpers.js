import { ELEMENTS, RESOURCES, RESOURCES_INFO, TEMPLATE_STRINGS } from "../data/constants.js";

export const replaceElementTemplates = (_element, _requirements) => {
    let tier1, tier2, tier3, tier4;

    // Grab the corresponding resources based on the Element received
    switch (_element) {
        case ELEMENTS.FIRE.ID:
            tier1 = RESOURCES.FIRE_ESSENCE.ID;
            tier2 = RESOURCES.FIRE_FRAGMENT.ID;
            tier3 = RESOURCES.FIRE_GEM.ID;
            tier4 = RESOURCES.RUBY.ID;
            break;
        case ELEMENTS.WATER.ID:
            tier1 = RESOURCES.WATER_ESSENCE.ID;
            tier2 = RESOURCES.WATER_FRAGMENT.ID;
            tier3 = RESOURCES.WATER_GEM.ID;
            tier4 = RESOURCES.SAPPHIRE.ID;
            break;
        case ELEMENTS.WIND.ID:
            tier1 = RESOURCES.WIND_ESSENCE.ID;
            tier2 = RESOURCES.WIND_FRAGMENT.ID;
            tier3 = RESOURCES.WIND_GEM.ID;
            tier4 = RESOURCES.EMERALD.ID;
            break;
        case ELEMENTS.THUNDER.ID:
            tier1 = RESOURCES.THUNDER_ESSENCE.ID;
            tier2 = RESOURCES.THUNDER_FRAGMENT.ID;
            tier3 = RESOURCES.THUNDER_GEM.ID;
            tier4 = RESOURCES.TOPAZ.ID;
            break;
        case ELEMENTS.EARTH.ID:
            tier1 = RESOURCES.EARTH_ESSENCE.ID;
            tier2 = RESOURCES.EARTH_FRAGMENT.ID;
            tier3 = RESOURCES.EARTH_GEM.ID;
            tier4 = RESOURCES.ZIRCON.ID;
            break;
        case ELEMENTS.LIGHT.ID:
            tier1 = RESOURCES.LIGHT_ESSENCE.ID;
            tier2 = RESOURCES.LIGHT_FRAGMENT.ID;
            tier3 = RESOURCES.LIGHT_GEM.ID;
            tier4 = RESOURCES.DIAMOND.ID;
            break;
        case ELEMENTS.DARK.ID:
            tier1 = RESOURCES.DARK_ESSENCE.ID;
            tier2 = RESOURCES.DARK_FRAGMENT.ID;
            tier3 = RESOURCES.DARK_GEM.ID;
            tier4 = RESOURCES.OBSIDIAN.ID;
            break;
        default:
            return null;
    }

    // Create a full copy of the object (So the original isn't modified)
    let requirements = structuredClone(_requirements);

    // Update the template strings with the correct resource
    requirements.forEach(requirement => {
        requirement.RESOURCE = requirement.RESOURCE.replace(TEMPLATE_STRINGS.TIER1, tier1);
        requirement.RESOURCE = requirement.RESOURCE.replace(TEMPLATE_STRINGS.TIER2, tier2);
        requirement.RESOURCE = requirement.RESOURCE.replace(TEMPLATE_STRINGS.TIER3, tier3);
        requirement.RESOURCE = requirement.RESOURCE.replace(TEMPLATE_STRINGS.TIER4, tier4);
    });

    // Return the correct requirements
    return requirements;
}

export const getResourceInformation = (resourceID, information = RESOURCES_INFO.ALL) => {
    let retInfo = null;

    if (RESOURCES[resourceID] === undefined) {
        return retInfo;
    }

    switch (information) {
        case RESOURCES_INFO.ID:
            retInfo = RESOURCES[resourceID].ID;
            break;
        case RESOURCES_INFO.DISPLAY_NAME:
            retInfo = RESOURCES[resourceID].DISPLAY_NAME;
            break;
        case RESOURCES_INFO.ELEMENT:
            retInfo = RESOURCES[resourceID].ELEMENT;
            break;
        case RESOURCES_INFO.TIER:
            retInfo = RESOURCES[resourceID].TIER;
            break;
        case RESOURCES_INFO.ALL:
            retInfo = RESOURCES[resourceID];
            break;
    }

    return retInfo;
}

export const getElementDisplayName = elementID => {
    if (ELEMENTS[elementID] === undefined) {
        return "";
    }

    return ELEMENTS[elementID].DISPLAY_NAME;
}