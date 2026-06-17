import logger from "../logger.js";

import { redisClient } from "../services/redis.js";



export async function analyzeDm1Error({ customer, gateway, data }) {

  try {

    if (!data) return;



    const topic_path = `${customer}/${gateway}/DM1/${data.HASH || "NO-HASH"}`;

    const lastTs = Number(await redisClient.get(topic_path)) || 0;

    const delta = Date.now() - lastTs;



    // throttle 60s

    if (delta < 60_000) {

      logger.info(`[DM1] throttled: ${topic_path} (delta=${delta}ms)`);

      return;

    }



    await redisClient.set(topic_path, Date.now(), {

      expiration: { type: "EX", value: 120 },

    });



    logger.warn(

      `[DM1] RX customer=${customer} gateway=${gateway} data=${JSON.stringify(data)}`

    );

  } catch (error) {

    logger.error(`[DM1 Analyzer] Error: ${error.message}`);

  }

}
