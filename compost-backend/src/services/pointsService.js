/**
 * Simple points logic for the hackathon.
 * Base points per verified submission: 10 pts
 * +1 pt per kg of compost (rounded down)
 * Streak bonus (3+ days in a row): +5 pts flat (Mocked for now as per simplicity rule)
 */
function calculatePoints(weightKg, streakBonus = false) {
    const basePoints = 10;
    const weightPoints = Math.floor(weightKg);
    const streakPoints = streakBonus ? 5 : 0;

    return basePoints + weightPoints + streakPoints;
}

module.exports = {
    calculatePoints,
};
