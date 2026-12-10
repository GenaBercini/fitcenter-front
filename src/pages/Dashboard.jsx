import React from "react";
import { useOutlet } from "react-router-dom";
import Demo from "../components/Dashboard/Accordion";
import Main from "./Main";
import { Box, Flex, Heading, VStack } from "@chakra-ui/react";

const Dashboard = () => {
  const outlet = useOutlet();

  return (
    <Flex minH="100vh" bg="gray.100">
      <Box
        w="260px"
        bg="gray.800"
        color="white"
        py={6}
        px={4}
        display="flex"
        flexDirection="column"
      >
        <Heading fontSize="xl" mb={6} color="white">
          FitCenter
        </Heading>

        <VStack align="start" spacing={4} w="100%">
          <Box h="1px" bg="gray.600" w="100%" mb={2} />
          <Demo />
        </VStack>
      </Box>

      <Box flex="1" bg="gray.50" p={{ base: 4, md: 8 }} overflowY="auto">
        {outlet || <Main />}
      </Box>
    </Flex>
  );
};

export default Dashboard;