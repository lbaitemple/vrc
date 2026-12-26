"""Protocol tests using explicit demo responses; no vendor software or robot is contacted."""
import http.client
import json
import threading
import unittest
from types import SimpleNamespace
from serve import make_server

class BridgeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server=make_server(SimpleNamespace(demo=True,dll_error=None),0)
        cls.port=cls.server.server_address[1]
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True)
        cls.thread.start()
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join()
    def request(self, method,path,body=None,headers=None):
        con=http.client.HTTPConnection("127.0.0.1",self.port,timeout=3)
        h={"Host":f"127.0.0.1:{self.port}","Origin":f"http://127.0.0.1:{self.port}","X-VRCL-Request":"identify","Content-Type":"application/json"}
        h.update(headers or {})
        con.request(method,path,json.dumps(body) if body is not None else None,h)
        res=con.getresponse()
        data=json.loads(res.read())
        self.assertIsNone(res.getheader("Access-Control-Allow-Origin"))
        con.close();return res.status,data
    def test_demo_status(self):
        code,r=self.request("GET","/api/epson/status")
        self.assertEqual(code,200);self.assertEqual(r["mode"],"demo");self.assertTrue(r["ready"])
    def test_demo_detect(self):
        for robot,model in [(1,"GX8-A652S"),(2,"VT6L"),(3,"GX4-A251S")]:
            code,r=self.request("POST","/api/epson/detect",{"connection":-1,"robot":robot,"acknowledged":True})
            self.assertEqual(code,200);self.assertEqual(r["source"],"demo");self.assertEqual(r["robot"]["model"],model)
    def test_reject_bad(self):
        body={"connection":-1,"robot":1,"acknowledged":True}
        for headers in [{"Origin":"https://malicious.example"},{"Host":"remote.example"},{"X-VRCL-Request":""}]:
            code,_=self.request("POST","/api/epson/detect",body,headers)
            self.assertEqual(code,403)
        for wrong in [{**body,"acknowledged":False},{**body,"robot":True},{**body,"robot":0},{**body,"connection":99},{**body,"command":"Motor On"}]:
            code,_=self.request("POST","/api/epson/detect",wrong);self.assertEqual(code,400)
        code,_=self.request("POST","/api/epson/move",body);self.assertEqual(code,404)
        code,_=self.request("OPTIONS","/api/epson/detect");self.assertEqual(code,403)
    def test_multiple_profile_selection_demo(self):
        code,r=self.request("POST","/api/epson/detect",{"connection":3,"robot":1,"acknowledged":True})
        self.assertEqual(code,200);self.assertEqual(r["status"],"choose-connection");self.assertNotIn("robot",r)
if __name__=="__main__": unittest.main()
