class connectionManager():
    ListOfConnected=  []

    def connect(self, connection ):
        if connection not in self.ListOfConnected:
            self.ListOfConnected.append(connection)
        else :
            return


    def disconnect(self,connection ):
        self.ListOfConnected.remove(connection)

    async def  broadCast(self , data):
        l = self.ListOfConnected[:]
        for conn in l :
            try :
                await conn.send_json(data)
            except  :
                self.disconnect(connection=conn)
                print("Went wrong")
                