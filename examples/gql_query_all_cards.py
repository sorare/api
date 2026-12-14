# First install:
# pip install gql[aiohttp]

import asyncio

from gql import Client, gql
from gql.transport.aiohttp import AIOHTTPTransport


async def main():

    transport = AIOHTTPTransport(
        url="https://api.sorare.com/graphql",
        # headers = {"Authorization": "Bearer <TheUserAccessToken>"}
    )

    async with Client(transport=transport) as session:

        query = gql(
            """
            query getCards($slugs: [String!]) {
                anyCards(slugs: $slugs) {
                    name
                    seasonYear
                    rarityTyped
                }
            }
        """
        )

        result = await session.execute(
            query,
            variable_values={"slugs": ["aaron-judge-19920426-2022-unique-1"]},
        )

        for card in result["anyCards"]:
            print(f"  {card['name']} ({card['seasonYear']}, {card['rarityTyped']})")


asyncio.run(main())
