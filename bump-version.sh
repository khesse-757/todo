#!/bin/bash
# bump-version.sh - Helper script to bump version numbers

set -e

VERSION_FILE="VERSION"
DOCKER_COMPOSE_FILE="docker-compose.yml"

# Check VERSION file exists
if [ ! -f "$VERSION_FILE" ]; then
  echo "Error: VERSION file not found"
  exit 1
fi

CURRENT_VERSION=$(cat "$VERSION_FILE" | tr -d '[:space:]')
echo "Current version: $CURRENT_VERSION"
echo ""
echo "What type of version bump?"
echo "  1) Patch (x.x.X) - Bug fixes"
echo "  2) Minor (x.X.0) - New features, backwards compatible"
echo "  3) Major (X.0.0) - Breaking changes"
echo "  4) Custom version"
echo ""
read -p "Enter choice (1-4): " choice

IFS='.' read -r major minor patch <<< "$CURRENT_VERSION"

case $choice in
  1)
    NEW_VERSION="$major.$minor.$((patch + 1))"
    ;;
  2)
    NEW_VERSION="$major.$((minor + 1)).0"
    ;;
  3)
    NEW_VERSION="$((major + 1)).0.0"
    ;;
  4)
    read -p "Enter new version (e.g., 1.2.3): " NEW_VERSION
    ;;
  *)
    echo "Invalid choice"
    exit 1
    ;;
esac

echo ""
echo "Bumping version: $CURRENT_VERSION -> $NEW_VERSION"

# Update VERSION file
echo "$NEW_VERSION" > "$VERSION_FILE"
echo "  Updated $VERSION_FILE"

# Update docker-compose.yml
if [ -f "$DOCKER_COMPOSE_FILE" ]; then
  sed -i.bak "s/REACT_APP_VERSION=$CURRENT_VERSION/REACT_APP_VERSION=$NEW_VERSION/" "$DOCKER_COMPOSE_FILE"
  rm -f "$DOCKER_COMPOSE_FILE.bak"
  echo "  Updated $DOCKER_COMPOSE_FILE"
fi

echo ""
echo "Version updated to $NEW_VERSION"
echo ""
echo "Next steps:"
echo "  1. Review your changes"
echo "  2. git add VERSION docker-compose.yml"
echo "  3. git commit -m 'Bump version to $NEW_VERSION'"
echo "  4. git push origin main"
echo ""
echo "The GitHub Action will automatically:"
echo "  - Create tag v$NEW_VERSION"
echo "  - Generate release notes from commits"
echo "  - Create a GitHub release"