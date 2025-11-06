/*
================================================================================
File: /backend/modules/core-api/groups/group.controller.js
Description: Contains the business logic for managing device groups.
================================================================================
*/
const Group = require('../../../models/group.model');
const Device = require('../../../models/device.model');

// @desc    Get all groups for the authenticated user
// @route   GET /api/groups
// @access  Private
const getGroups = async (req, res) => {
    try {
        const groups = await Group.find({ user: req.user.id });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new group
// @route   POST /api/groups
// @access  Private
const createGroup = async (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Please add a name for the group' });
    }

    try {
        const group = await Group.create({
            name,
            user: req.user.id,
        });
        res.status(201).json(group);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a group
// @route   PUT /api/groups/:id
// @access  Private
const updateGroup = async (req, res) => {
    try {
        const group = await Group.findOne({ _id: req.params.id, user: req.user.id });

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        group.name = req.body.name || group.name;
        const updatedGroup = await group.save();
        res.json(updatedGroup);

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a group
// @route   DELETE /api/groups/:id
// @access  Private
const deleteGroup = async (req, res) => {
    try {
        const group = await Group.findOne({ _id: req.params.id, user: req.user.id });

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Optional: Check if any devices are still in this group before deleting
        const devicesInGroup = await Device.countDocuments({ group: req.params.id });
        if (devicesInGroup > 0) {
            return res.status(400).json({ message: 'Cannot delete group with active devices' });
        }

        await group.deleteOne();
        res.json({ message: 'Group removed' });

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};


module.exports = {
    getGroups,
    createGroup,
    updateGroup,
    deleteGroup,
};
